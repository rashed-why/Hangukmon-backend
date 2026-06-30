import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Delete,
  UseInterceptors,
  Post,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ProfileService } from '../services/profile.service';
import {
  UpdateNameDto,
  UpdatePhoneDto,
  UpdatePasswordDto,
  UpdateProfilePictureDto,
} from '../dtos/profile-update.dto';
import { AdminUpdateProfileDto } from '../dtos/admin-profile-update.dto';
import { UserOutput } from '../../user/dtos/user-output.dto';
import { ResponseDto } from '../../common/dtos/response.dto';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { I18nService } from 'nestjs-i18n';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { User } from '../../user/entities/user.entity';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  InitiatePhoneVerificationDto,
  PhoneVerificationDto,
} from '../../user/dtos/user-common.dto';
import { PhoneVerificationPurpose } from '../../common/enums/user.enum';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';

@ApiTags('User Profile')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(
    private readonly service: ProfileService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Fetch current user profile' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async getProfile(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const profile = await this.service.getProfile(user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.profileFetched',
        profile,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.profilefetchFailed',
      );
    }
  }

  @Patch('update-name')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update user name' })
  async updateName(
    @CurrentUser() user: User,
    @Body() dto: UpdateNameDto,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const updated = await this.service.updateProfileName(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.updateSuccess',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.updateFailed',
      );
    }
  }

  @Patch('update-password')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update user password' })
  async changePassword(
    @CurrentUser() user: User,
    @Body() dto: UpdatePasswordDto,
  ): Promise<ResponseDto<{ success: boolean }>> {
    try {
      const result = await this.service.updatePassword(user, dto);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.passwordChanged',
        { success: result },
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.passwordChangeFailed',
      );
    }
  }

  @Patch('update-img')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Update user profile picture' })
  async changePicture(
    @CurrentUser() user: User,
    @Body() dto: UpdateProfilePictureDto,
    @UploadedFile(new FilenameDecodePipe()) image: File,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const result = await this.service.updateProfilePicture(user.id, image);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.profilePicChanged',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.profilePicChangeFailed',
      );
    }
  }

  @Post('initiate-new-phone-verification')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async initiatePhoneVerification(
    @CurrentUser() user: User,
    @Body() input: InitiatePhoneVerificationDto,
  ): Promise<ResponseDto<{ sent: boolean }>> {
    try {
      const result = await this.service.initiateNewPhoneVerification(
        user,
        input.phone,
        input.countryCode,
        PhoneVerificationPurpose.ACCOUNT_UPDATE,
      );
      return generateSuccessResponse(
        this.i18n,
        'auth.messages.otpSentSuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'auth.messages.otpSentFailed',
      );
    }
  }

  @Post('new-phone-verify-phone')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async verifyPhone(
    @Body() input: PhoneVerificationDto,
  ): Promise<ResponseDto<{ verified: boolean }>> {
    try {
      const result = await this.service.verifyPhone(input);
      return generateSuccessResponse(
        this.i18n,
        'auth.messages.verifySuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'auth.messages.verifyFailed',
      );
    }
  }

  @Patch('update-phone')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update user phone' })
  async updatePhone(
    @CurrentUser() user: User,
    @Body() dto: UpdatePhoneDto,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const updated = await this.service.updateProfilePhone(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.updateSuccess',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.updateFailed',
      );
    }
  }

  @Patch('admin/update-profile')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update admin profile' })
  async updateAdminProfile(
    @CurrentUser() user: User,
    @Body() dto: AdminUpdateProfileDto,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const updated = await this.service.updateAdminProfile(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.updateSuccess',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.updateFailed',
      );
    }
  }

  @Delete('withdraw')
  @ApiOperation({ summary: 'Cancel/withdraw user membership' })
  async withdraw(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<{ withdrawn: boolean }>> {
    try {
      const result = await this.service.withdrawMembership(user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.withdrawSuccess',
        { withdrawn: result },
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.withdrawFailed',
      );
    }
  }
}
