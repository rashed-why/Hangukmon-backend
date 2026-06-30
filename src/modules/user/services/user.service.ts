import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  InternalServerErrorException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  MoreThan,
  Repository,
  IsNull,
  Not,
  EntityManager,
  Brackets,
} from 'typeorm';
import { plainToInstance, plainToClass } from 'class-transformer';
import { User } from '../entities/user.entity';
import { EmailVerification } from '../entities/email_verification.entity';
import { PhoneVerification } from '../entities/phone_verification.entity';
import { UserAuth } from '../entities/user_auth.entity';
import { UserProfile } from '../entities/user_profile.entity';
import { PasswordReset } from '../entities/password_reset.entity';
import { LoginAttempt } from '../entities/login_attempt.entity';
import { compare, hash } from 'bcrypt';
import { UserOutput, UserOutputSlim } from '../dtos/user-output.dto';
import {
  UserBaseInput,
  AdminUserBaseUpdate,
  AdminUserBaseInput,
} from '../../common/dtos/user-base-input.dto';
import { UserInput } from '../dtos/user-input.dto';
import { UserUpdate } from '../dtos/user-update.dto';
import { PhoneVerificationDto } from '../dtos/user-common.dto';
import {
  PhoneVerificationPurpose,
  ROLE,
  MembershipStatus,
  ProviderType,
} from '../../common/enums/user.enum';
import { continueWithGmailInput } from '../../auth/dtos/auth-register-gmail-input.dto';
import {
  SchoolMemberOutputDto,
  CorporateMemberOutputDto,
} from '../dtos/member-mgt.dto';
import { MemberMgtQueryDto } from '../dtos/member-query.dto';
import { verifyGoogleToken } from '../../auth/utils/google-token.helper';
import { I18nService } from 'nestjs-i18n';
import { startOfDay, endOfDay } from 'date-fns';
import { SmsService } from '../../sms/services/sms.service';
import { EmailService } from '../../emailer/services/email.service';
import { DataSource } from 'typeorm';
import * as crypto from 'crypto';
import { MediaUploadService } from '../../media/services/media.services';
import {
  AdminDto,
  AdminWithdrawMembershipDto,
} from '../../common/dtos/admin.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,

    @InjectRepository(UserProfile) private profileRepo: Repository<UserProfile>,

    @InjectRepository(EmailVerification)
    private emailVerifRepo: Repository<EmailVerification>,

    @InjectRepository(PhoneVerification)
    private phoneVerifRepo: Repository<PhoneVerification>,

    @InjectRepository(UserAuth) private authRepo: Repository<UserAuth>,

    @InjectRepository(PasswordReset)
    private passwordResetRepo: Repository<PasswordReset>,

    @InjectRepository(LoginAttempt)
    private loginAttemptRepo: Repository<LoginAttempt>,

    private readonly i18n: I18nService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) { }

  async findAll(): Promise<UserOutput[]> {
    try {
      const users = await this.repo.find({
        relations: [
          'profile',
          'emailVerifications',
          'phoneVerifications',
          'authProviders',
        ],
      });
      return plainToInstance(UserOutput, users);
    } catch (error) {
      throw new InternalServerErrorException(await this.i18n.t('user.messages.getAllFailed'));
    }
  }

  async findOne(id: string): Promise<UserOutput> {
    try {
      const user = await this.repo.findOne({
        where: { id },
        relations: [
          'profile',
          'emailVerifications',
          'phoneVerifications',
          'authProviders',
        ],
      });

      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }

      return plainToInstance(UserOutput, user);
    } catch (error) {
      throw new NotFoundException(await this.i18n.t('user.messages.getByIdFailed'));
    }
  }

  async findAllSlim(
    filters: MemberMgtQueryDto,
    page: number,
    limit: number,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    jobStatus: 'True' | 'False' | null = null,
  ): Promise<[UserOutputSlim[], number]> {
    try {
      const qb = this.repo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('user.loginAttempts', 'loginAttempts')
        .leftJoinAndSelect('user.resumes', 'resumes')
        .leftJoinAndSelect('user.studyResume', 'studyResume')
        .leftJoinAndSelect('user.schoolApplication', 'schoolApplication')
        .leftJoinAndSelect('user.jobApplication', 'jobApplication').andWhere(`
          user.phone IS NOT NULL 
          AND user.phone <> '' 
          AND user.password IS NOT NULL 
          AND user.password <> ''
      `);

      if (filters.status?.length) {
        const uniqueStatuses = [...new Set(filters.status)];

        if (uniqueStatuses.length === 1 && uniqueStatuses[0] === 'pending') {
          return [[], 0];
        }

        const cleanedStatuses = uniqueStatuses.filter((s) => s !== 'pending');
        if (cleanedStatuses.length) {
          qb.andWhere('user.membershipStatus IN (:...status)', {
            status: cleanedStatuses,
          });
        }
      }

      if (filters.search) {
        const searchTerm = `%${filters.search}%`;

        qb.andWhere(
          new Brackets((qb) => {
            qb.where('"user"."email" ILIKE :search', { search: searchTerm })
              .orWhere('"user"."phone" ILIKE :search', { search: searchTerm })
              .orWhere('profile.full_name ILIKE :search', {
                search: searchTerm,
              })
              .orWhere('profile.phone ILIKE :search', { search: searchTerm })
              .orWhere('profile.country_code ILIKE :search', {
                search: searchTerm,
              })
              .orWhere('"user"."membershipStatus"::text ILIKE :search', {
                search: searchTerm,
              });
          }),
        );
      }

      // if (jobStatus) {
      //   qb.andWhere('resumes.jobSeekerStatus = :jobStatus', { jobStatus });
      // }

      if (jobStatus) {
        if (jobStatus == 'True') {
          // Only users with resume.jobSeekerStatus = true
          qb.andWhere('resumes.jobSeekerStatus = true');
        } else if (jobStatus == 'False') {
          // Users with resume.jobSeekerStatus = false OR no resume at all
          qb.andWhere(
            new Brackets((qb) => {
              qb.where('resumes.jobSeekerStatus = false')
                .orWhere('resumes.id IS NULL');
            }),
          );
        }
      }

      // ✅ Sorting
      qb.orderBy(`user.${sortBy}`, sortOrder);

      // ✅ Pagination
      qb.skip((page - 1) * limit).take(limit);

      const [users, total] = await qb.getManyAndCount();

      // ✅ Transform output
      const mappedUsers = users.map((user) => {
        const lastSuccessfulLogin = user.loginAttempts
          ?.filter((a) => a.lastAttemptAt && a.attemptCount === 0)
          .sort(
            (a, b) =>
              new Date(b.lastAttemptAt).getTime() -
              new Date(a.lastAttemptAt).getTime(),
          )[0];

        // Get gender & dob from the resume (use latest or first)
        const studyResume = user.studyResume?.[0];
        const resume = user.resumes?.[0];

        const yearOfBirth =
          studyResume?.yearOfBirth || resume?.yearOfBirth || null;
        const gender = resume?.gender || null;
        const job_seeker_score = resume?.jobSeekerScore || null;
        const job_seeker_status = resume?.jobSeekerStatus || false;

        return plainToInstance(
          UserOutputSlim,
          {
            ...user,
            gender,
            dob: yearOfBirth,
            job_seeker_score,
            job_seeker_status,
            lastLoginAt: lastSuccessfulLogin?.lastAttemptAt ?? null,
            study_apllication_count: user.schoolApplication?.length || 0,
            job_application_count: user.jobApplication?.length || 0,
          },
          {
            excludeExtraneousValues: true,
          },
        );
      });

      return [mappedUsers, total];
    } catch (error) {
      throw new InternalServerErrorException(await this.i18n.t('user.messages.getAllFailed'));
    }
  }

  async findOneSlim(id: string): Promise<UserOutputSlim> {
    try {
      const user = await this.repo.findOne({
        where: { id },
        relations: [
          'profile',
          'loginAttempts',
          'resumes',
          'studyResume',
          'schoolApplication',
          'jobApplication',
        ],
      });

      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }

      const lastSuccessfulLogin = user.loginAttempts
        ?.filter((a) => a.lastAttemptAt && a.attemptCount === 0)
        .sort(
          (a, b) =>
            new Date(b.lastAttemptAt).getTime() -
            new Date(a.lastAttemptAt).getTime(),
        )[0];

      const studyResume = user.studyResume?.[0];
      const resume = user.resumes?.[0];

      const yearOfBirth =
        studyResume?.yearOfBirth || resume?.yearOfBirth || null;
      const gender = resume?.gender || null;
      const job_seeker_score = resume?.jobSeekerScore || null;

      return plainToInstance(
        UserOutputSlim,
        {
          ...user,
          gender,
          dob: yearOfBirth,
          job_seeker_score,
          lastLoginAt: lastSuccessfulLogin?.lastAttemptAt ?? null,
          study_apllication_count: user.schoolApplication?.length || 0,
          job_application_count: user.jobApplication?.length || 0,
        },
        {
          excludeExtraneousValues: true,
        },
      );
    } catch (error) {
      throw new NotFoundException(await this.i18n.t('user.messages.getByIdFailed'));
    }
  }

  async UniversityMemberMgt(
    filters: MemberMgtQueryDto,
    page: number,
    limit: number,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[SchoolMemberOutputDto[], number]> {
    try {
      const qb = this.repo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('user.loginAttempts', 'loginAttempts')
        .leftJoinAndSelect('user.subscribedSchool', 'school')
        .loadRelationCountAndMap('school.schoolNoticeCount', 'school.notices')
        .loadRelationCountAndMap('school.jobNoticeCount', 'school.jobNotices')
        .where(':role = ANY(user.roles)', { role: 'SCHOOL' });

      if (filters.status?.length) {
        qb.andWhere('user.membershipStatus IN (:...status)', {
          status: filters.status,
        });
      }

      if (filters.search) {
        const searchTerm = `%${filters.search}%`;
        qb.andWhere(
          new Brackets((qb) => {
            qb.where('LOWER(school.name) LIKE LOWER(:search)', {
              search: searchTerm,
            })
              .orWhere('LOWER(school.name_en) LIKE LOWER(:search)', {
                search: searchTerm,
              })
              .orWhere('school.phoneNumber ILIKE :search', {
                search: searchTerm,
              })
              .orWhere('user.email ILIKE :search', { search: searchTerm })
              .orWhere('user.phone ILIKE :search', { search: searchTerm })
              .orWhere('LOWER(profile.full_name) LIKE LOWER(:search)', {
                search: searchTerm,
              })
              .orWhere('"user"."membershipStatus"::text ILIKE :search', {
                search: searchTerm,
              });
          }),
        );
      }

      qb.orderBy(`user.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      const mapped: SchoolMemberOutputDto[] = data.map((u) => {
        const lastSuccessfulLogin =
          u.loginAttempts
            ?.filter((a) => a.lastAttemptAt && a.attemptCount === 0)
            ?.sort(
              (a, b) =>
                new Date(b.lastAttemptAt).getTime() -
                new Date(a.lastAttemptAt).getTime(),
            )?.[0]?.lastAttemptAt ?? null;

        return {
          id: u.id,
          schoolId: u.subscribedSchool?.id,
          email: u.email,
          phoneNumber: u.profile?.phone ?? null,
          name: u.profile?.full_name ?? null,
          countryCode: u.profile?.country_code ?? null,
          membershipStatus: u.membershipStatus,
          schoolName: u.subscribedSchool?.name ?? null,
          schoolPhone: u.subscribedSchool?.phoneNumber ?? null,
          schoolNoticeCount:
            (u.subscribedSchool as any)?.schoolNoticeCount ?? 0, // or add to entity
          jobNoticeCount: (u.subscribedSchool as any)?.jobNoticeCount ?? 0,
          createdAt: u.createdAt,
          lastLoginAt: lastSuccessfulLogin,
        };
      });

      return [mapped, total];
    } catch (error) {
      console.error('UniversityMemberMgt error:', error);
      throw error;
    }
  }

  async CorporateMemberMgt(
    filters: MemberMgtQueryDto,
    page: number,
    limit: number,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[CorporateMemberOutputDto[], number]> {
    try {
      const qb = this.repo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('user.loginAttempts', 'loginAttempts')
        .leftJoinAndSelect('user.subscribedCorporate', 'corporate')
        .loadRelationCountAndMap(
          'corporate.jobNoticeCount',
          'corporate.jobNotices',
        )
        .where(':role = ANY(user.roles)', { role: 'COMPANY' });

      if (filters.status?.length) {
        qb.andWhere('user.membershipStatus IN (:...status)', {
          status: filters.status,
        });
      }

      if (filters.search) {
        const searchTerm = `%${filters.search}%`;
        qb.andWhere(
          new Brackets((qb) => {
            qb.where('LOWER(corporate.name) LIKE LOWER(:search)', {
              search: searchTerm,
            })
              .orWhere('LOWER(corporate.name_en) LIKE LOWER(:search)', {
                search: searchTerm,
              })
              .orWhere('corporate.phoneNumber ILIKE :search', {
                search: searchTerm,
              })
              .orWhere('user.email ILIKE :search', { search: searchTerm })
              .orWhere('user.phone ILIKE :search', { search: searchTerm })
              .orWhere('LOWER(profile.full_name) LIKE LOWER(:search)', {
                search: searchTerm,
              })
              .orWhere('"user"."membershipStatus"::text ILIKE :search', {
                search: searchTerm,
              });
          }),
        );
      }

      qb.orderBy(`user.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      const mapped: CorporateMemberOutputDto[] = data.map((u) => {
        const lastSuccessfulLogin =
          u.loginAttempts
            ?.filter((a) => a.lastAttemptAt && a.attemptCount === 0)
            ?.sort(
              (a, b) =>
                new Date(b.lastAttemptAt).getTime() -
                new Date(a.lastAttemptAt).getTime(),
            )?.[0]?.lastAttemptAt ?? null;

        return {
          id: u.id,
          corporateId: u.subscribedCorporate.id,
          email: u.email,
          phoneNumber: u.profile?.phone ?? null,
          name: u.profile?.full_name ?? null,
          countryCode: u.profile?.country_code ?? null,
          membershipStatus: u.membershipStatus,
          corporateName: u.subscribedCorporate?.name ?? null,
          corporatePhone: u.subscribedCorporate?.phoneNumber ?? null,
          jobNoticeCount: (u.subscribedCorporate as any)?.jobNoticeCount ?? 0,
          createdAt: u.createdAt,
          lastLoginAt: lastSuccessfulLogin,
        };
      });

      return [mapped, total];
    } catch (error) {
      console.error('CorporateMemberMgt error:', error);
      throw error;
    }
  }

  async create(userInput: UserInput, userId?: string): Promise<UserOutput> {
    try {
      const { email, password, name, phone, countryCode } = userInput;
      const formattedPhone = `+${countryCode}${phone}`;
      let uid: string;

      const existingUser = await this.repo.findOne({
        where: [{ email, deletedAt: IsNull() }, { phone: formattedPhone, deletedAt: IsNull() }],
      });

      if (!password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }

      if (!(await this.isPhoneRecentlyVerified(formattedPhone))) {
        throw new UnauthorizedException(
          await this.i18n.t('auth.messages.phoneVerificationError'),
        );
      }

      const hashedPassword = await hash(password, 10);

      if (!userId) {
        console.log(existingUser)
        if (
          existingUser &&
          existingUser.membershipStatus !== MembershipStatus.WITHDRAW &&
          existingUser.phone !== null &&
          existingUser.password !== null
        ) {
          throw new ForbiddenException(await this.i18n.t('user.messages.inUse'));
        }

        if (existingUser && existingUser.phone === null && existingUser.password === null) {
          // Allow re-registration with same email if previous user had no phone and no password (incomplete registration)
          await this.repo.update(
            { id: existingUser.id },
            {
              phone: formattedPhone,
              password: hashedPassword,
              isVerified: true,
              isDisabled: false,
              roles: userInput.roles,
              membershipType: userInput.membership_type,
              providerType: ProviderType.LOCAL,
            },
          );

          await this.profileRepo.update(
            { user_id: existingUser.id },
            {
              full_name: name,
              phone_verified: true,
              phone: formattedPhone,
              country_code: countryCode,
            },
          );

          uid = existingUser.id;
        } else {
          const user = this.repo.create({
            email,
            phone: formattedPhone,
            password: hashedPassword,
            isVerified: true,
            isDisabled: false,
            roles: userInput.roles,
            membershipType: userInput.membership_type,
            providerType: ProviderType.LOCAL,
          });
          await this.repo.save(user);

          const profile = this.profileRepo.create({
            user_id: user.id,
            full_name: name,
            phone_verified: true,
            phone: formattedPhone,
            country_code: countryCode,
          });
          await this.profileRepo.save(profile);
          uid = user.id;
        }
      } else {
        if (
          existingUser &&
          existingUser.membershipStatus !== MembershipStatus.WITHDRAW &&
          existingUser.id !== userId
        ) {
          throw new ForbiddenException(await this.i18n.t('user.messages.inUse'));
        }

        // Update existing user flow
        await this.repo.update(
          { id: userId },
          {
            phone: formattedPhone,
            password: hashedPassword,
            isVerified: true,
            isDisabled: false,
            roles: userInput.roles,
            membershipType: userInput.membership_type,
          },
        );

        await this.profileRepo.update(
          { user_id: userId },
          {
            full_name: name,
            phone_verified: true,
            phone: formattedPhone,
            country_code: countryCode,
          },
        );
        uid = userId;
      }

      const userWithRelations = await this.repo.findOne({
        where: { id: uid },
        relations: [
          'profile',
          'emailVerifications',
          'phoneVerifications',
          'authProviders',
        ],
      });

      return plainToInstance(UserOutput, userWithRelations);
    } catch (error) {
      console.log('error', error);

      throw error;

    }
  }

  async createNormalMember(
    userInput: AdminUserBaseInput,
    img?: File,
  ): Promise<UserOutput> {
    try {
      const {
        email,
        password,
        userName,
        userPhoneNumber,
        userCountryCode,
        membership_type,
        roles,
        membership_status,
      } = userInput;

      let profileImageUrl;

      if (img) {
        profileImageUrl = await this.mediaUploadService.uploadToS3(
          img,
          'profile-pictures',
          'image',
        );
      }

      const formattedPhone = `+${userCountryCode}${userPhoneNumber}`;

      const existingUser = await this.repo.findOne({
        where: [{ email }, { phone: formattedPhone }],
      });
      if (existingUser) {
        throw new ForbiddenException(await this.i18n.t('user.messages.inUse'));
      }

      if (!password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }

      const hashedPassword = await hash(password, 10);

      const user = this.repo.create({
        email,
        phone: formattedPhone,
        password: hashedPassword,
        isVerified: true,
        isDisabled: false,
        roles,
        membershipType: membership_type,
        membershipStatus: membership_status,
        agreeToAllTerms: userInput.agreeToAllTerms,
        agreeToMarketing: userInput.agreeToMarketing,
        agreeToPersonalInfoUse: userInput.agreeToPersonalInfoUse,
      });
      const savedUser = await this.repo.save(user);

      const profile = this.profileRepo.create({
        user_id: savedUser.id,
        full_name: userName,
        phone_verified: false,
        phone: formattedPhone,
        country_code: userCountryCode,
        profile_image: profileImageUrl ?? null,
      });
      await this.profileRepo.save(profile);

      const userWithRelations = await this.repo.findOne({
        where: { id: savedUser.id },
        relations: [
          'profile',
          'emailVerifications',
          'phoneVerifications',
          'authProviders',
        ],
      });

      return plainToInstance(UserOutput, userWithRelations);
    } catch (error) {
      console.log('error', error);
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      // Otherwise, fallback
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.createFailed'),
      );
    }
  }

  async createMember(
    userInput: UserBaseInput,
    manager: EntityManager,
    roles: ROLE[],
  ): Promise<User> {
    try {
      const {
        email,
        password,
        userName,
        userPhoneNumber,
        userCountryCode,
        membership_type,
        membership_status,
      } = userInput;
      const formattedPhone = `+${userCountryCode}${userPhoneNumber}`;

      const existingUser = await manager.findOne(User, {
        where: [{ email }, { phone: formattedPhone }],
      });
      if (existingUser) {
        throw new ForbiddenException(await this.i18n.t('user.messages.inUse'));
      }

      if (!password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }

      const hashedPassword = await hash(password, 10);

      const user = manager.create(User, {
        email,
        phone: formattedPhone,
        password: hashedPassword,
        isVerified: true,
        isDisabled: false,
        roles,
        membershipType: membership_type,
        membershipStatus: membership_status,
        agreeToAllTerms: userInput.agreeToAllTerms,
        agreeToMarketing: userInput.agreeToMarketing,
        agreeToPersonalInfoUse: userInput.agreeToPersonalInfoUse,
      });
      const savedUser = await manager.save(User, user);

      const profile = manager.create(UserProfile, {
        user_id: savedUser.id,
        full_name: userName,
        phone_verified: false,
        phone: formattedPhone,
        country_code: userCountryCode,
      });
      await manager.save(UserProfile, profile);

      return savedUser;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      // Otherwise, fallback
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.createFailed'),
      );
    }
  }

  async updateMember(
    userId: string,
    userInput: UserBaseInput,
    manager: EntityManager,
    roles: ROLE[],
  ): Promise<User> {
    try {
      const {
        email,
        password,
        userName,
        userPhoneNumber,
        userCountryCode,
        membership_type,
      } = userInput;
      const formattedPhone = `+${userCountryCode}${userPhoneNumber}`;

      // Check if user exists
      const existingUser = await manager.findOne(User, {
        where: { id: userId },
        relations: ['profile'],
      });

      if (!existingUser) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: userId } }));
      }

      const conflictUser = await this.repo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.profile', 'profile')
        .where('user.id != :id', { id: userId })
        .andWhere(
          new Brackets((qb) => {
            qb.where('user.phone = :phone OR profile.phone = :phone', {
              phone: formattedPhone,
            }).orWhere('user.email = :email', { email });
          }),
        )
        .getOne();

      if (conflictUser) {
        throw new BadRequestException(
          await this.i18n.t('user.messages.inUse'),
        );
      }

      // Update password only if provided
      let hashedPassword = existingUser.password;
      if (password) {
        hashedPassword = await hash(password, 10);
      }

      // Update main user data
      existingUser.email = email;
      existingUser.phone = formattedPhone;
      existingUser.password = hashedPassword;
      existingUser.roles = roles;
      existingUser.membershipType =
        membership_type ?? existingUser.membershipType;
      existingUser.agreeToAllTerms = userInput.agreeToAllTerms;
      existingUser.agreeToMarketing = userInput.agreeToMarketing;
      existingUser.agreeToPersonalInfoUse = userInput.agreeToPersonalInfoUse;
      existingUser.membershipStatus =
        userInput.membership_status as MembershipStatus;

      const savedUser = await manager.save(User, existingUser);

      if (existingUser.profile) {
        existingUser.profile.full_name = userName;
        existingUser.profile.phone = formattedPhone;
        existingUser.profile.country_code = userCountryCode;
        await manager.save(UserProfile, existingUser.profile);
      }

      return savedUser;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      // Otherwise, fallback
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.createFailed'),
      );
    }
  }

  private async isPhoneRecentlyVerified(phone: string): Promise<boolean> {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const verification = await this.phoneVerifRepo.findOne({
      where: {
        phone,
        purpose: PhoneVerificationPurpose.ACCOUNT_ACTIVATION,
        verifiedAt: Not(IsNull()),
        updatedAt: MoreThan(tenMinutesAgo),
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return !!verification;
  }

  async update(id: string, userInput: UserUpdate): Promise<UserOutput> {
    try {
      const user = await this.repo.findOne({
        where: { id },
        relations: ['profile'],
      });

      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }

      const { email, phone, name, roles, membership_type } = userInput;

      // Update user base fields
      if (email) user.email = email;
      if (roles) user.roles = [roles];
      if (phone) user.phone = phone;
      if (membership_type) user.membershipType = membership_type;

      await this.repo.save(user);

      // Update user profile fields
      if (user.profile) {
        if (name) user.profile.full_name = name;
        await this.profileRepo.save(user.profile);
      }

      const updatedUser = await this.repo.findOne({
        where: { id },
        relations: [
          'profile',
          'emailVerifications',
          'phoneVerifications',
          'authProviders',
        ],
      });

      return plainToInstance(UserOutput, updatedUser);
    } catch (error) {
      throw new InternalServerErrorException(await this.i18n.t('user.messages.updateFailed'));
    }
  }

  async adminUpdateUser(
    id: string,
    userInput: AdminUserBaseUpdate,
  ): Promise<UserOutput> {
    try {
      const user = await this.repo.findOne({
        where: { id },
        relations: ['profile'],
      });
      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }

      const {
        email,
        userCountryCode,
        userPhoneNumber,
        userName,
        roles,
        membership_type,
        agreeToAllTerms,
        agreeToMarketing,
        agreeToPersonalInfoUse,
        profileImageUrl,
      } = userInput;

      const formattedPhone = `+${userCountryCode}${userPhoneNumber}`;

      const existsPhoneOrEmail = await this.repo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.profile', 'profile')
        .where('user.id != :id', { id })
        .andWhere(
          new Brackets((qb) => {
            qb.where('user.phone = :phone OR profile.phone = :phone', {
              phone: formattedPhone,
            }).orWhere('user.email = :email', { email });
          }),
        )
        .getOne();

      if (existsPhoneOrEmail) {
        throw new BadRequestException(
          await this.i18n.t('user.messages.inUse'),
        );
      }

      // Update user base fields
      if (email) user.email = email;
      if (roles) user.roles = roles;
      if (userPhoneNumber) user.phone = formattedPhone;
      if (membership_type) user.membershipType = membership_type;
      if (agreeToAllTerms !== undefined) user.agreeToAllTerms = agreeToAllTerms;
      if (agreeToMarketing !== undefined)
        user.agreeToMarketing = agreeToMarketing;
      if (agreeToPersonalInfoUse !== undefined)
        user.agreeToPersonalInfoUse = agreeToPersonalInfoUse;

      await this.repo.save(user);

      // Update user profile fields
      if (user.profile) {
        if (userName) user.profile.full_name = userName;
        if (userPhoneNumber) user.profile.phone = userPhoneNumber;
        if (userCountryCode) user.profile.country_code = userCountryCode;
        if (profileImageUrl) user.profile.profile_image = profileImageUrl;
        await this.profileRepo.save(user.profile);
      }

      // Handle password update if provided
      if (userInput.password) {
        user.password = await hash(userInput.password, 10);
      }

      await this.repo.save(user);
      return plainToInstance(UserOutput, user);
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async initiatePasswordReset(email: string): Promise<{ sent: boolean }> {
    const user = await this.repo.findOne({
      where: { email },
      relations: ['emailVerifications'],
    });

    if (!user) {
      throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: email } }));
    }

    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    const dailyCount = await this.emailVerifRepo.count({
      where: {
        user: { id: user.id },
        createdAt: Between(todayStart, todayEnd),
      },
    });

    if (dailyCount >= 5) {
      throw new BadRequestException(
        await this.i18n.t('auth.messages.emailVerificationAttemptError'),
      );
    }
    const secureToken = crypto.randomBytes(32).toString('hex');
    // Build reset URL with query params
    const FE_BASE_URL = process.env.FE_BASE_URL;
    const resetLink = `${FE_BASE_URL}/reset-password?token=${secureToken}&email=${encodeURIComponent(email)}`;

    const sent = await this.emailService.sendTemplatedEmail(
      email,
      'Reset Your Password',
      'password-reset',
      {
        resetUrl: resetLink,
      },
    );

    if (!sent) {
      throw new ForbiddenException(await this.i18n.t('common.email.SendingError'));
    }

    const verification = this.emailVerifRepo.create({
      user: user,
      token: secureToken,
      expiresAt: new Date(Date.now() + 1000 * 60 * 5),
    });

    const passwordReset = this.passwordResetRepo.create({
      user,
      resetToken: secureToken,
      expiresAt: new Date(Date.now() + 1000 * 60 * 5),
    });

    await this.emailVerifRepo.save(verification);
    await this.passwordResetRepo.save(passwordReset);

    return { sent: true };
  }

  async verifyPasswordResetCode(
    email: string,
    otpCode: string,
    newPassword: string,
  ): Promise<{ valid: boolean }> {
    const user = await this.repo.findOne({
      where: { email },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: email } }));
    }

    const now = new Date();

    const record = await this.emailVerifRepo.findOne({
      where: {
        user: { id: user.id },
        token: otpCode,
        verifiedAt: IsNull(),
        expiresAt: MoreThan(now),
      },
    });

    const passwordReset = await this.passwordResetRepo.findOne({
      where: {
        user: { id: user.id },
        resetToken: otpCode,
        usedAt: IsNull(),
        expiresAt: MoreThan(now),
      },
      order: { createdAt: 'DESC' },
    });

    if (!record || !passwordReset) {
      throw new BadRequestException(await this.i18n.t('auth.messages.invalidVerificationCode'));
    }

    // ✅ Transaction begins
    return await this.dataSource.transaction(async (manager) => {
      const hashedPassword = await hash(newPassword, 10);

      // 1. Mark password reset used
      passwordReset.usedAt = now;
      await manager.getRepository(PasswordReset).save(passwordReset);

      // 2. Mark email as verified
      record.verifiedAt = now;
      await manager.getRepository(EmailVerification).save(record);

      // 3. Update user password
      user.password = hashedPassword;
      user.isDisabled = false;
      await manager.getRepository(User).save(user);

      // 4. Mark profile as verified
      await manager
        .getRepository(UserProfile)
        .update({ user_id: user.id }, { email_verified: true });

      return { valid: true };
    });
  }

  async verifyPhone(
    inputDto: PhoneVerificationDto,
  ): Promise<{ verified: boolean }> {
    const { countryCode, phone, otp_code, purpose } = inputDto;
    const formattedPhone = `+${countryCode}${phone}`;

    const record = await this.phoneVerifRepo.findOne({
      where: { phone: formattedPhone, otpCode: otp_code, purpose },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new UnauthorizedException(await this.i18n.t('auth.messages.invalidOTP'));
    }

    record.verifiedAt = new Date();
    await this.phoneVerifRepo.save(record);
    await this.profileRepo.update(
      { phone, country_code: countryCode },
      { phone_verified: true },
    );

    return { verified: true };
  }

  async initiatePhoneVerification(
    phone: string,
    countryCode: string,
    purpose: PhoneVerificationPurpose,
  ): Promise<{ sent: boolean }> {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());
    const formattedPhone = `+${countryCode}${phone}`;

    const dailyCount = await this.phoneVerifRepo.count({
      where: {
        phone: formattedPhone,
        createdAt: Between(todayStart, todayEnd),
      },
    });

    if (dailyCount >= 5) {
      throw new BadRequestException(await this.i18n.t('auth.messages.phoneVerificationAttemptError'));
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const message = `Your HANGUKMON verification code is: ${otp}`;
    const sent = await this.smsService.sendSms(formattedPhone, message);

    if (!sent) {
      throw new BadRequestException(
        await this.i18n.t('common.sms.SendingError'),
      );
    }

    const verification = this.phoneVerifRepo.create({
      phone: formattedPhone,
      otpCode: otp,
      purpose,
      expiresAt: new Date(Date.now() + 1000 * 60 * 5),
    });

    await this.phoneVerifRepo.save(verification);

    return { sent: true };
  }

  async emailExists(email: string): Promise<boolean> {
    const user = await this.repo.findOne({ where: { email } });
    if (user?.phone === null || user?.password === null) {
      return !user;
    }
    return !!user;
  }

  async phoneExists(phone: string): Promise<boolean> {
    const user = await this.repo.findOne({ where: { phone } });
    return !!user;
  }

  async continueWithGmail(input: continueWithGmailInput): Promise<UserOutput> {
    try {
      const decoded = await verifyGoogleToken(input.token);

      const now = Math.floor(Date.now() / 1000);
      if (!decoded.exp || now > decoded.exp) {
        throw new UnauthorizedException(await this.i18n.t('auth.messages.googleTokenExpired'));
      }

      if (!decoded.email_verified) {
        throw new ForbiddenException(await this.i18n.t('auth.messages.googleEmailError'));
      }

      const email = decoded.email!;
      const name = decoded.name;
      const picture = decoded.picture;

      // Step 1: Check if user already exists
      let user = await this.repo.findOne({
        where: { email },
        relations: ['profile'],
      });

      if (user) {
        // Return existing user if found
        return plainToInstance(
          UserOutput,
          { ...user, is_new_user: this.isNewUser(user) },
          { excludeExtraneousValues: true },
        );
      }

      // Process new user if not found
      return await this.dataSource.transaction(async (manager) => {
        try {
          const userRepo = manager.getRepository(User);
          const profileRepo = manager.getRepository(UserProfile);

          // Step 1: Create user record
          user = userRepo.create({
            email,
            isVerified: true,
            isDisabled: false,
            roles: input.roles,
            membershipType: input.membership_type,
            providerType: ProviderType.GOOGLE,
          });
          await userRepo.save(user);

          const profile = profileRepo.create({
            user_id: user.id,
            full_name: name,
            phone_verified: false,
            email_verified: true,
            phone: undefined,
            profile_image: picture,
          });
          await profileRepo.save(profile);

          const userWithRelations = await manager.getRepository(User).findOne({
            where: { id: user.id },
            relations: ['profile'],
          });

          return plainToInstance(
            UserOutput,
            { ...userWithRelations, is_new_user: this.isNewUser(user) },
            { excludeExtraneousValues: true },
          );
        } catch (err) {
          console.error('Transaction failed:', err);
          throw err; // rethrow so outer catch sees it
        }
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.createFailed'),
      );
    }
  }

  public isNewUser(user?: User): boolean {
    if (user && user.phone && user.password) {
      return false;
    }
    return true;
  }

  async updateLoginAttempt(
    user: User,
    isSuccess: boolean,
  ): Promise<boolean | 'LOCKED'> {
    try {
      const now = new Date();
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      let attempt = await this.loginAttemptRepo.findOne({
        where: {
          user: { id: user.id },
          createdAt: Between(todayStart, todayEnd),
        },
      });

      // If login was successful
      if (isSuccess) {
        if (!attempt) {
          attempt = this.loginAttemptRepo.create({
            user,
            attemptCount: 0,
            lastAttemptAt: now,
            isLocked: false,
          });
        } else {
          attempt.attemptCount = 0;
          attempt.lastAttemptAt = now;
          attempt.isLocked = false;
        }

        // Re-enable user if previously disabled due to lock
        if (user.isDisabled) {
          user.isDisabled = false;
          await this.repo.save(user);
        }

        await this.loginAttemptRepo.save(attempt);
        return true;
      }

      // Failed login attempt
      if (!attempt) {
        attempt = this.loginAttemptRepo.create({
          user,
          attemptCount: 1,
          lastAttemptAt: now,
          isLocked: false,
        });
      } else {
        attempt.attemptCount += 1;
        attempt.lastAttemptAt = now;

        if (attempt.attemptCount >= 5) {
          attempt.isLocked = true;

          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setHours(0, 0, 0, 0);
          attempt.lockedUntil = tomorrow;

          // Disable user account
          user.isDisabled = true;
          await this.repo.save(user);
        }
      }

      await this.loginAttemptRepo.save(attempt);
      if (attempt.attemptCount === 5) {
        return 'LOCKED';
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  async findById(id: string): Promise<UserOutput> {
    try {
      const user = await this.repo.findOne({
        where: { id },
      });
      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }
      return plainToClass(
        UserOutput,
        { ...user, is_new_user: this.isNewUser(user) },
        {
          excludeExtraneousValues: true,
        },
      );
    } catch (error) {
      throw new NotFoundException(await this.i18n.t('user.messages.getByIdFailed'));
    }
  }

  async validateEmailPassword(
    email: string,
    pass: string,
  ): Promise<UserOutput> {
    try {
      const user = await this.repo.findOne({
        where: { email },
        relations: ['profile'],
      });

      // Check if the user exists
      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.loginCredDoesNotMatch', { args: { id: email } }));
      }

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);
      const attempt = await this.loginAttemptRepo.findOne({
        where: {
          user: { id: user.id },
          createdAt: Between(todayStart, todayEnd),
        },
      });

      if (attempt && attempt.attemptCount >= 5) {
        throw new UnauthorizedException(
          await this.i18n.t('user.messages.lockedAccount'),
        );
      }

      if (user.isDisabled) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.accountDisabled'));
      }

      // Check if the password matches
      if (!user.password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }
      const match = await compare(pass, user.password);

      if (!match) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.loginCredDoesNotMatch'));
      }

      return plainToInstance(UserOutput, user);
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }

      throw new UnauthorizedException(await this.i18n.t('user.messages.loginCredDoesNotMatch'));
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const user = await this.repo.findOneBy({ id });
      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id } }));
      }

      await this.repo.delete(id);
      await this.repo.update(
        { id: user.id },
        { isDisabled: true, membershipStatus: MembershipStatus.WITHDRAW },
      );
    } catch (error) {
      throw new InternalServerErrorException(await this.i18n.t('user.messages.deleteFailed'));
    }
  }

  async findByEmail(email: string): Promise<UserOutput | undefined> {
    try {
      const user = await this.repo.findOne({
        where: { email },
        relations: ['profile'],
      });

      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.notFound', { args: { id: email } }));
      }

      return plainToClass(UserOutput, user, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.getByIdFailed'),
      );
    }
  }

  async findUserEntityByEmail(email: string): Promise<User | undefined> {
    try {
      const user = await this.repo.findOne({
        where: {
          email,
        },
        relations: [
          'corporateChecklists',
          'studyAbroadChecklists',
          'resumes',
          'resumes.educations',
          'resumes.careers',
          'loginAttempts',
        ],
      });

      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.loginCredDoesNotMatch', { args: { id: email } }));
      }

      return user;
    } catch (error) {
      throw error;
    }
  }

  async findByPhone(phone: string): Promise<UserOutput | undefined> {
    try {
      const user = await this.repo.findOne({
        where: { phone },
        relations: ['profile'],
      });

      if (!user) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.notFound', { args: { id: phone } }));
      }

      return plainToClass(UserOutput, user, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.getByIdFailed'),
      );
    }
  }

  async selfEnable(dto: AdminDto): Promise<{ success: boolean }> {
    try {
      const admin = await this.repo.findOne({
        where: { email: dto.email },
      });

      if (!admin || !admin.roles.includes(ROLE.ADMIN)) {
        throw new UnauthorizedException(await this.i18n.t('common.invalidUser'));
      }

      if (!admin.password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }

      const isPasswordValid = await compare(dto.password, admin.password);

      if (!isPasswordValid) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.invalidCredentials'));
      }

      await this.repo.update({ id: admin.id }, { isDisabled: false });

      return { success: true };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async withdrawMembership(
    adminId: string,
    dto: AdminWithdrawMembershipDto,
  ): Promise<{ success: boolean }> {
    try {
      const admin = await this.repo.findOne({ where: { id: adminId } });

      if (!admin || !admin.roles.includes(ROLE.ADMIN)) {
        throw new UnauthorizedException(await this.i18n.t('common.invalidUser'));
      }

      if (!admin.password) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.passwordNotSet'));
      }

      const isPasswordValid = await compare(dto.password, admin.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException(await this.i18n.t('user.messages.invalidCredentials'));
      }

      const user = await this.repo.findOne({ where: { id: dto.userId } });
      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: dto.userId } }));
      }

      await this.repo.delete(user.id);
      await this.repo.update(
        { id: user.id },
        { isDisabled: true, membershipStatus: MembershipStatus.WITHDRAW },
      );

      return { success: true };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
