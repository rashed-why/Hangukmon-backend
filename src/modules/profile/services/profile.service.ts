import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Not, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { User } from '../../user/entities/user.entity';
import { PhoneVerification } from '../../user/entities/phone_verification.entity';
import { UserProfile } from '../../user/entities/user_profile.entity';
import { UserOutput } from '../../user/dtos/user-output.dto';
import {
  UpdateNameDto,
  UpdatePasswordDto,
  UpdatePhoneDto,
} from '../dtos/profile-update.dto';
import { AdminUpdateProfileDto } from '../dtos/admin-profile-update.dto';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { UserService } from '../../user/services/user.service';
import {
  MembershipStatus,
  PhoneVerificationPurpose,
} from '../../common/enums/user.enum';
import { DataSource } from 'typeorm';
import { PhoneVerificationDto } from '../../user/dtos/user-common.dto';
import { MediaUploadService } from '../../media/services/media.services';
import { AuthService } from '../../auth/services/auth.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(UserProfile)
    private readonly profileRepo: Repository<UserProfile>,
    @InjectRepository(PhoneVerification)
    private readonly phoneVerifRepo: Repository<PhoneVerification>,
    private readonly i18n: I18nService,
    private userService: UserService,
    private authService: AuthService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  async getProfile(id: string): Promise<UserOutput> {
    try {
      const user = await this.userRepo.findOne({
        where: { id },
        relations: ['profile', 'resumes', 'resumes.educations', 'resumes.careers'],
      });

      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: id } }));
      }

      const resume = user.resumes?.[0];

      const highestEducationLevel = this.authService.getHighestEducationLevel(
        resume?.educations || [],
      );
      const totalExperienceInMonths = this.authService.calculateTotalExperienceInMonths(
        resume?.careers || [],
      );
      const totalMnthExperience = totalExperienceInMonths % 12;
      const primaryOccupation = resume?.primaryOccupation || '';

      const latestSchool = this.authService.getLatestSchool(resume?.educations || [])

      return plainToInstance(UserOutput, {
        ...user,
        latestSchool: latestSchool,
        highestEducation: highestEducationLevel,
        totalMnthExperience,
        primaryOccupation,
      }, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      throw new NotFoundException(await this.i18n.t('user.messages.getByIdFailed'));
    }
  }

  async updateProfileName(id: string, dto: UpdateNameDto): Promise<UserOutput> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['profile'],
    });

    if (!user) throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: id } }));


    user.profile.full_name = dto.full_name;

    await this.profileRepo.save(user.profile);
    return plainToInstance(UserOutput, user, {
      excludeExtraneousValues: true,
    });
  }

  async updateProfilePicture(id: string, img?: File): Promise<UserOutput> {
    try {
      const user = await this.userRepo.findOne({
        where: { id },
        relations: ['profile'],
      });

      if (!user) {
        throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: id } }));
      }

      if (!img) {
        throw new BadRequestException(await this.i18n.t('common.media.noFileUploaded'));
      }

      // Upload the image to S3
      const profileImageUrl = await this.mediaUploadService.uploadToS3(
        img,
        'profile-pictures',
        'image',
      );

      // If user has a profile, update it. Otherwise, create it.
      if (user.profile) {
        user.profile.profile_image = profileImageUrl;
        await this.profileRepo.save(user.profile);
      } else {
        const profile = this.profileRepo.create({
          user,
          profile_image: profileImageUrl,
        });
        await this.profileRepo.save(profile);
      }

      const updatedUser = await this.userRepo.findOne({
        where: { id },
        relations: ['profile'],
      });

      return plainToInstance(UserOutput, updatedUser);
    } catch (error) {
      throw error;
    }
  }

  async updateProfilePhone(
    id: string,
    dto: UpdatePhoneDto,
  ): Promise<UserOutput> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['profile'],
    });

    const { countryCode, phone } = dto;
    const formattedPhone = `+${countryCode}${phone}`;

    if (!(await this.isPhoneRecentlyVerified(formattedPhone))) {
      throw new UnauthorizedException(await this.i18n.t('auth.messages.phoneVerificationError'));
    }

    if (!user) throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: id } }));


    // Use a transaction to update both entities atomically
    await this.dataSource.transaction(async (manager) => {
      user.phone = formattedPhone;
      user.profile.phone = formattedPhone;
      user.profile.country_code = countryCode;
      user.profile.phone_verified = true;

      await manager.getRepository(User).save(user);
      await manager.getRepository(UserProfile).save(user.profile);
    });

    return plainToInstance(UserOutput, user, {
      excludeExtraneousValues: true,
    });
  }

  async updatePassword(
    currentUser: User,
    dto: UpdatePasswordDto,
  ): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id: currentUser.id } });

    if (!user) throw new NotFoundException('User not found');

    if (user.password) {
      const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
      if (!isMatch) {
        throw new BadRequestException(await this.i18n.t('user.messages.incorrectCurrentPassword'));
      }

      const isSamePassword = await bcrypt.compare(
        dto.newPassword,
        user.password,
      );
      if (isSamePassword) {
        // Same password — no need to update
        return true;
      }
    }

    user.password = await bcrypt.hash(dto.newPassword, 12);
    await this.userRepo.save(user);

    return true;
  }

  async updateAdminProfile(
    user_id: string,
    dto: AdminUpdateProfileDto,
  ): Promise<UserOutput> {
    const user = await this.userRepo.findOne({
      where: { id: user_id },
      relations: ['profile'],
    });

    if (!user) throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: user_id } }));


    // Update name if provided
    if (dto.name && user.profile) {
      user.profile.full_name = dto.name;
      await this.dataSource.getRepository('UserProfile').save(user.profile);
    }

    // Update password only if it's changed
    if (dto.newPassword && user.password) {
      const isSamePassword = await bcrypt.compare(
        dto.newPassword,
        user.password,
      );
      if (!isSamePassword) {
        user.password = await bcrypt.hash(dto.newPassword, 12);
        await this.userRepo.save(user);
      }
    }

    return plainToInstance(UserOutput, user, {
      excludeExtraneousValues: true,
    });
  }

  async withdrawMembership(id: string): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id } });

    if (!user) throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: id } }));

    user.isDisabled = true;
    user.membershipStatus = MembershipStatus.WITHDRAW;
    await this.userRepo.save(user);

    await this.userRepo.softDelete(user.id);

    return true;
  }

  async hardDeleteUser(id: string): Promise<boolean> {
    await this.userRepo.delete(id);
    return true;
  }

  private async isPhoneRecentlyVerified(phone: string): Promise<boolean> {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const verification = await this.phoneVerifRepo.findOne({
      where: {
        phone,
        purpose: PhoneVerificationPurpose.ACCOUNT_UPDATE,
        verifiedAt: Not(IsNull()),
        updatedAt: MoreThan(tenMinutesAgo),
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return !!verification;
  }

  async verifyPhone(
    input: PhoneVerificationDto,
  ): Promise<{ verified: boolean }> {
    const verification = await this.userService.verifyPhone(input);
    return verification;
  }

  async initiateNewPhoneVerification(
    user: User,
    newPhone: string,
    newCountryCode: string,
    purpose: PhoneVerificationPurpose,
  ): Promise<{ sent: boolean }> {
    const formattedPhone = `+${newCountryCode}${newPhone}`;

    // 1. Validate that the new phone is not same as current user's existing phone
    const currentUser = await this.userRepo.findOne({
      where: { id: user.id },
      relations: ['profile'],
    });

    if (!currentUser) {
      throw new NotFoundException(await this.i18n.t('user.messages.notFound', { args: { id: user.id } }));
    }

    const currentPhone = currentUser.phone || currentUser.profile?.phone;
    if (formattedPhone === currentPhone) {
      throw new BadRequestException(
        await this.i18n.t('auth.messages.newPhoneError')
      );
    }

    // 2. Validate that no other user already has the new phone number
    const phoneExists = await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .where('user.id != :id', { id: currentUser.id })
      .andWhere('(user.phone = :phone OR profile.phone = :phone)', {
        phone: formattedPhone,
      })
      .getOne();

    if (phoneExists) {
      throw new BadRequestException(await this.i18n.t('auth.messages.phoneInUse'));
    }

    const verification = await this.userService.initiatePhoneVerification(
      newPhone,
      newCountryCode,
      purpose,
    );
    return verification;
  }
}
