import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { plainToClass, plainToInstance } from 'class-transformer';
import { UserOutput, UserOutputAuth } from '../../user/dtos/user-output.dto';
import { UserService } from '../../user/services/user.service';
import { RegisterInput } from '../dtos/auth-register-input.dto';
import { RegisterOutput } from '../dtos/auth-register-output.dto';
import { PhoneVerificationDto } from '../../user/dtos/user-common.dto';
import {
  AuthTokenOutput,
  UserAccessTokenClaims,
} from '../dtos/auth-token-output.dto';
import { continueWithGmailInput } from '../dtos/auth-register-gmail-input.dto';
import {
  MembershipStatus,
  PhoneVerificationPurpose,
} from '../../common/enums/user.enum';
import { verifyGoogleToken } from '../utils/google-token.helper';
import { ROLE } from '../../common/enums/user.enum';
import { I18nService } from 'nestjs-i18n';
@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private i18n: I18nService,
  ) { }

  async validateUser(email: string, password: string): Promise<UserOutput> {
    const user = await this.userService.validateEmailPassword(email, password);
    // Prevent disabled users from logging in.
    if (user.isDisabled) {
      throw new UnauthorizedException(await this.i18n.t('user.messages.disabledAccount'));
    }

    if (user.membershipStatus != MembershipStatus.NORMAL) {
      throw new ForbiddenException(await this.i18n.t('auth.messages.notAllowedToLogin'));
    }

    return user;
  }

  async register(
    input: RegisterInput,
    userId?: string,
  ): Promise<RegisterOutput> {
    const user = await this.userService.create(input, userId);
    return plainToClass(RegisterOutput, user);
  }

  async emailExists(email: string): Promise<boolean> {
    const user = await this.userService.emailExists(email);
    return !!user;
  }

  async phoneExists(phone: string): Promise<boolean> {
    const user = await this.userService.phoneExists(phone);
    return !!user;
  }

  async verifyPhone(
    input: PhoneVerificationDto,
  ): Promise<{ verified: boolean }> {
    const verification = await this.userService.verifyPhone(input);
    return verification;
  }

  async findAccountVerifyPhone(
    input: PhoneVerificationDto,
  ): Promise<UserOutput> {
    const isVerified = await this.userService.verifyPhone(input);

    const { countryCode, phone } = input;
    const formattedPhone = `+${countryCode}${phone}`;

    if (isVerified) {
      const user = await this.userService.findByPhone(formattedPhone);
      return plainToInstance(UserOutput, user);
    }

    const responseSub = await this.i18n.t('args.sub.getAccountByPhone');
    throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: responseSub } }));
  }

  async initiatePhoneVerification(
    phone: string,
    countryCode: string,
    purpose: PhoneVerificationPurpose,
  ): Promise<{ sent: boolean }> {
    const verification = await this.userService.initiatePhoneVerification(
      phone,
      countryCode,
      purpose,
    );
    return verification;
  }

  async initiatePasswordReset(email: string): Promise<{ sent: boolean }> {
    const verification = await this.userService.initiatePasswordReset(email);
    return verification;
  }

  async verifyPasswordResetCode(
    email: string,
    otpCode: string,
    newPassword: string,
  ): Promise<{ valid: boolean }> {
    const verification = await this.userService.verifyPasswordResetCode(
      email,
      otpCode,
      newPassword,
    );
    return verification;
  }

  async registerGmail(input: continueWithGmailInput): Promise<AuthTokenOutput> {
    try {
      const userOutput = await this.userService.continueWithGmail(input);
      const user = await this.userService.findUserEntityByEmail(
        userOutput.email,
      );

      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.unableToFindUser'));
      }

      const authToken = this.getAuthToken(userOutput);

      // Track successful login attempt
      const updatedAttempt = await this.userService.updateLoginAttempt(
        user,
        true,
      );
      if (!updatedAttempt) {
        throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
      }

      return authToken;
    } catch (error) {
      // Track failed login attempt
      const decoded = await verifyGoogleToken(input.token);

      if (!decoded.email) {
        throw new UnauthorizedException('invalid Google token');
      }

      const user = await this.userService.findUserEntityByEmail(decoded.email);
      if (user) {
        const result = await this.userService.updateLoginAttempt(user, false);
        if (result === 'LOCKED') {
          throw new UnauthorizedException(
            await this.i18n.t('user.messages.lockedAccount'),
          );
        }
      }

      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
    }
  }

  async login(email: string, password: string): Promise<AuthTokenOutput> {
    try {
      const userClaims = await this.validateUser(email, password);
      const user = await this.userService.findUserEntityByEmail(email);
      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.unableToFindUser'));
      }

      const authToken = this.getAuthToken(userClaims);

      const resume = user.resumes?.[0];

      const highestEducationLevel = this.getHighestEducationLevel(
        resume?.educations || [],
      );
      const totalExperienceInMonths = this.calculateTotalExperienceInMonths(
        resume?.careers || [],
      );
      const totalMnthExperience = totalExperienceInMonths % 12;
      const primaryOccupation = resume?.primaryOccupation || '';

      const lastSuccessfulLogin = user.loginAttempts
        ?.filter((a) => a.lastAttemptAt && a.attemptCount === 0)
        .sort(
          (a, b) =>
            new Date(b.lastAttemptAt).getTime() -
            new Date(a.lastAttemptAt).getTime(),
        )[0];

      const latestSchool = this.getLatestSchool(resume?.educations || [])
      // Track successful login attempt
      const updatedAttempt = await this.userService.updateLoginAttempt(
        user,
        true,
      );
      if (!updatedAttempt) {
        throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
      }

      const userOutput = plainToClass(
        UserOutputAuth,
        {
          ...user,
          is_new_user: this.userService.isNewUser(user),
          latestSchool: latestSchool,
          highestEducation: highestEducationLevel,
          totalMnthExperience,
          primaryOccupation,
          lastLoginAt: lastSuccessfulLogin?.lastAttemptAt ?? null,
        },
        {
          excludeExtraneousValues: true,
        },
      );

      return {
        ...authToken,
        user: userOutput,
      };
    } catch (error) {
      // Track failed login attempt
      const user = await this.userService.findUserEntityByEmail(email);
      if (user) {
        const result = await this.userService.updateLoginAttempt(user, false);
        if (result === 'LOCKED') {
          throw new UnauthorizedException(
            await this.i18n.t('user.messages.lockedAccount'),
          );
        }
      }

      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
    }
  }

  public getHighestEducationLevel(
    educations: { graduationCategory: string }[],
  ): string | null {
    if (!educations || educations.length === 0) return null;

    const priorityMap: Record<string, number> = {
      high_school_graduation: 1,
      college_graduation_2nd_3rd_year: 2,
      college_graduation_4th_year: 3,
      graduate_graduation: 4,
    };

    const highest = educations.reduce(
      (best, current) => {
        const currentPriority = priorityMap[current.graduationCategory] || 0;
        const bestPriority = best
          ? priorityMap[best.graduationCategory] || 0
          : 0;
        return currentPriority > bestPriority ? current : best;
      },
      null as { graduationCategory: string } | null,
    );

    return highest?.graduationCategory || null;
  }

  public calculateTotalExperienceInMonths(
    careers: {
      employmentYearAndMonth: string;
      retirementYearAndMonth: string;
    }[],
  ): number {
    if (!careers || careers.length === 0) return 0;

    return careers.reduce((total, career) => {
      if (career.employmentYearAndMonth && career.retirementYearAndMonth) {
        const start = new Date(career.employmentYearAndMonth + '-01');
        const end = new Date(career.retirementYearAndMonth + '-01');

        const months =
          (end.getFullYear() - start.getFullYear()) * 12 +
          (end.getMonth() - start.getMonth());
        return total + Math.max(0, months);
      }
      return total;
    }, 0);
  }

  public getLatestSchool(educations: {
    isCurrent: boolean;
    graduationYear: string;
    schoolName: string;
    majorsAndDegrees: string;
    graduationCategory: string;
    degree?: string;
  }[]): string | null {
    if (!educations || educations.length === 0) return null;

    // First, check if there's any current education
    const currentEducation = educations.find(edu => edu.isCurrent);
    if (currentEducation) {
      return currentEducation.schoolName

    }

    // If no current education, find the one with the latest graduation year
    const latestEducation = educations.reduce((latest, current) => {
      // Compare graduation years (format: 'YYYY-MM')
      const currentYear = current.graduationYear;
      const latestYear = latest.graduationYear;

      // If current year is later than latest year, or if latest is null/undefined
      if (!latestYear || currentYear > latestYear) {
        return current;
      }

      return latest;
    });

    return latestEducation.schoolName
  }

  async adminLogin(email: string, password: string): Promise<AuthTokenOutput> {
    try {
      const userClaims = await this.validateUser(email, password);
      const user = await this.userService.findUserEntityByEmail(email);
      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.unableToFindUser'));
      }

      const allowedRoles = [ROLE.ADMIN, ROLE.COMPANY, ROLE.SCHOOL];
      if (!user.roles.some((role) => allowedRoles.includes(role))) {
        // throw new UnauthorizedException('You are not authorized to login');
        throw new UnauthorizedException(await this.i18n.t('common.UNAUTHORIZED'));
      }

      const authToken = this.getAuthToken(userClaims);

      // Track successful login attempt
      const updatedAttempt = await this.userService.updateLoginAttempt(
        user,
        true,
      );
      if (!updatedAttempt) {
        throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
      }

      const userOutput = plainToClass(
        UserOutputAuth,
        {
          ...user,
          is_new_user: this.userService.isNewUser(user),
        },
        {
          excludeExtraneousValues: true,
        },
      );

      return { ...authToken, user: userOutput };
    } catch (error) {
      // Track failed login attempt
      const user = await this.userService.findUserEntityByEmail(email);
      if (user) {
        const result = await this.userService.updateLoginAttempt(user, false);
        if (result === 'LOCKED') {
          throw new UnauthorizedException(
            await this.i18n.t('user.messages.lockedAccount')
          );
        }
      }

      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      throw new UnauthorizedException(await this.i18n.t('auth.messages.unableToLogin'));
    }
  }

  async refreshToken(token: string): Promise<AuthTokenOutput> {
    try {
      // Use verifyAsync to handle verification asynchronously and catch errors
      const decoded = await this.jwtService.verifyAsync(token); // Ensure token is valid

      // Check if the decoded token contains the required user information
      const user = await this.userService.findById(decoded.sub); // Use 'sub' claim for userId

      if (!user) {
        const entityUser = await this.i18n.t('args.entity.user');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));
      }

      // Return the new Auth Token with updated user and expiry information
      return this.getAuthToken(user);
    } catch (error) {
      // Handle specific JWT errors
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException(
          await this.i18n.t('auth.messages.refreshTokenExpired'),
        );
      }

      // Handle other errors (invalid token)
      throw new UnauthorizedException(await this.i18n.t('auth.messages.invalidRefreshToken'));
    }
  }

  async adminRefreshToken(token: string): Promise<AuthTokenOutput> {
    try {
      // Use verifyAsync to handle verification asynchronously and catch errors
      const decoded = await this.jwtService.verifyAsync(token); // Ensure token is valid

      // Check if the decoded token contains the required user information
      const user = await this.userService.findById(decoded.sub); // Use 'sub' claim for userId

      if (!user) {
        const entityUser = await this.i18n.t('args.entity.user');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));
      }

      if (!user.roles.includes(ROLE.ADMIN)) {
        throw new UnauthorizedException(await this.i18n.t('common.UNAUTHORIZED'));
      }

      // Return the new Auth Token with updated user and expiry information
      return this.getAuthToken(user);
    } catch (error) {
      // Handle specific JWT errors
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException(
          await this.i18n.t('auth.messages.refreshTokenExpired'),
        );
      }

      // Handle other errors (invalid token)
      throw new UnauthorizedException(await this.i18n.t('auth.messages.invalidRefreshToken'));
    }
  }

  getAuthToken(user: UserAccessTokenClaims | UserOutput): AuthTokenOutput {
    const subject = { sub: user.id };
    const payload = {
      full_name: user.profile?.full_name,
      sub: user.id,
      roles: user.roles,
    };

    // Convert expiration time to a number (to avoid string issues)
    const accessTokenExpiresIn =
      Number(this.configService.get('JWT_ACCESS_TOKEN_EXP_IN_SEC')) || 3600;
    const refreshTokenExpiresIn =
      Number(this.configService.get('JWT_REFRESH_TOKEN_EXP_IN_SEC')) || 7200;

    const issuedAt = Math.floor(Date.now() / 1000); // Current time in seconds
    const accessTokenExp = issuedAt + accessTokenExpiresIn;
    const refreshTokenExp = issuedAt + refreshTokenExpiresIn;

    const authToken = {
      user,
      accessToken: this.jwtService.sign(
        { ...payload, ...subject },
        { expiresIn: accessTokenExpiresIn },
      ),
      refreshToken: this.jwtService.sign(
        { ...subject },
        { expiresIn: refreshTokenExpiresIn },
      ),
      accessTokenExpiresAt: new Date(accessTokenExp * 1000),
      refreshTokenExpiresAt: new Date(refreshTokenExp * 1000),
    };

    return plainToClass(AuthTokenOutput, authToken, {
      excludeExtraneousValues: true,
    });
  }
}
