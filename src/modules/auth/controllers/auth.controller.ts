import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { RegisterInput } from '../dtos/auth-register-input.dto';
import { RegisterOutput } from '../dtos/auth-register-output.dto';
import { AuthTokenOutput } from '../dtos/auth-token-output.dto';
import { UserOutput } from '../../user/dtos/user-output.dto';
import {
  EmailCheckDto,
  PhoneCheckDto,
  PhoneVerificationDto,
  InitiatePhoneVerificationDto,
  VerifyResetCodeDto,
  PasswordResetRequestDto,
} from '../../user/dtos/user-common.dto';
import { LoginInput } from '../dtos/auth-login-input.dto';
import { RefreshTokenInput } from '../dtos/auth-refresh-token-input.dto';
import { continueWithGmailInput } from '../dtos/auth-register-gmail-input.dto';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { I18nService } from 'nestjs-i18n';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { PhoneVerificationPurpose } from '../../common/enums/user.enum';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { OptionalJwtAuthGuard } from '../../auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { ProviderType } from '../../common/enums/user.enum';
@ApiTags('Auth')
@WithAcceptLanguageHeader()
@Controller('auth')
@ApiBearerAuth('access-token')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly i18n: I18nService,
  ) { }

  @Post('register')
  @ApiConsumes('multipart/form-data')
  @UseGuards(OptionalJwtAuthGuard)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, type: RegisterOutput })
  async register(
    @Body() input: RegisterInput,
    @CurrentUser() user: User | null,
  ): Promise<ResponseDto<RegisterOutput>> {
    try {
      let newUser: RegisterOutput;
      if (input.is_google) {
        if (user && user.providerType !== ProviderType.GOOGLE) {
          throw new BadRequestException(
            'Account exists with a different sign-in method',
          );
        }

        newUser = user
          ? await this.authService.register(input, user.id)
          : await this.authService.register(input);
      } else {
        newUser = await this.authService.register(input);
      }

      return generateSuccessResponse(
        this.i18n,
        'user.messages.createUserSuccess',
        newUser,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.createFailed',
      );
    }
  }

  @Post('check-email')
  async emailExist(
    @Body() body: EmailCheckDto,
  ): Promise<ResponseDto<{ exists: boolean }>> {
    try {
      const exists = await this.authService.emailExists(body.email);
      return generateSuccessResponse(
        this.i18n,
        exists ? 'user.messages.emailExists' : 'user.messages.emailAvailable',
        { exists },
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.checkFailed',
      );
    }
  }

  @Post('check-phone')
  async phoneExist(
    @Body() body: PhoneCheckDto,
  ): Promise<ResponseDto<{ exists: boolean }>> {
    try {
      const exists = await this.authService.phoneExists(body.phone);
      return generateSuccessResponse(
        this.i18n,
        exists ? 'user.messages.phoneExists' : 'user.messages.phoneAvailable',
        { exists },
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.checkFailed',
      );
    }
  }

  @Post('initiate-new-account-phone-verification')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async initiatePhoneVerification(
    @Body() input: InitiatePhoneVerificationDto,
  ): Promise<ResponseDto<{ sent: boolean }>> {
    try {
      const phoneExists = await this.authService.phoneExists(`+${input.countryCode}${input.phone}`);
      if (phoneExists) {
        throw new BadRequestException('This phone number is already in use');
      }
      const result = await this.authService.initiatePhoneVerification(
        input.phone,
        input.countryCode,
        PhoneVerificationPurpose.ACCOUNT_ACTIVATION,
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

  @Post('new-account-activation-verify-phone')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async verifyPhone(
    @Body() input: PhoneVerificationDto,
  ): Promise<ResponseDto<{ verified: boolean }>> {
    try {
      const result = await this.authService.verifyPhone(input);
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

  @Post('initiate-find-account-phone-verification')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async initiateFindAccountPhoneVerification(
    @Body() input: InitiatePhoneVerificationDto,
  ): Promise<ResponseDto<{ sent: boolean }>> {
    try {
      const result = await this.authService.initiatePhoneVerification(
        input.phone,
        input.countryCode,
        PhoneVerificationPurpose.FIND_ACCOUNT,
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

  @Post('find-account-verify-phone')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async findAccountVerifyPhone(
    @Body() input: PhoneVerificationDto,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const result = await this.authService.findAccountVerifyPhone(input);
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

  @Post('initiate-password-reset')
  @ApiOperation({ summary: 'Initiate password reset by email' })
  async initiatePasswordReset(
    @Body() dto: PasswordResetRequestDto,
  ): Promise<ResponseDto<{ sent: boolean }>> {
    try {
      const result = await this.authService.initiatePasswordReset(dto.email);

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

  @Post('verify-and-reset-password')
  @ApiOperation({
    summary: 'Verify & reset password with the reset OTP code sent to email',
  })
  async verifyResetCode(
    @Body() dto: VerifyResetCodeDto,
  ): Promise<ResponseDto<{ valid: boolean }>> {
    try {
      const result = await this.authService.verifyPasswordResetCode(
        dto.email,
        dto.otpCode,
        dto.newPassword,
      );
      return generateSuccessResponse(
        this.i18n,
        'auth.messages.passwordupdateSuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'auth.messages.passwordupdateFailed',
      );
    }
  }

  @Post('gmail')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Continue via gmail' })
  async continueWithGmail(
    @Body() gmailUserInput: continueWithGmailInput,
  ): Promise<ResponseDto<AuthTokenOutput>> {
    try {
      const user = await this.authService.registerGmail(gmailUserInput);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.continueWithGmailSuccess',
        user,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.continueWithGmailFailed',
      );
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ status: 200, type: AuthTokenOutput })
  async login(@Body() input: LoginInput): Promise<AuthTokenOutput> {
    return this.authService.login(input.email, input.password);
  }

  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({ status: 200, type: AuthTokenOutput })
  async refreshToken(
    @Body() input: RefreshTokenInput,
  ): Promise<AuthTokenOutput> {
    return this.authService.refreshToken(input.refreshToken);
  }

  // ========== ADMIN AUTH ==========
  @Post('admin/login')
  @ApiOperation({ summary: 'Admin login' })
  @ApiResponse({ status: 200, type: AuthTokenOutput })
  async adminLogin(@Body() input: LoginInput): Promise<AuthTokenOutput> {
    return this.authService.adminLogin(input.email, input.password);
  }

  @Post('admin/refresh-token')
  @ApiOperation({ summary: 'Refresh admin access token' })
  @ApiResponse({ status: 200, type: AuthTokenOutput })
  async adminRefreshToken(
    @Body() input: RefreshTokenInput,
  ): Promise<AuthTokenOutput> {
    return this.authService.adminRefreshToken(input.refreshToken);
  }
}
