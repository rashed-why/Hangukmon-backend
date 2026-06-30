import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileService } from './services/profile.service';
import { PhoneVerification } from '../user/entities/phone_verification.entity';
import { User } from '../user/entities/user.entity';
import { UserProfile } from '../user/entities/user_profile.entity';
import { UserModule } from '../user/user.module';
import { ProfileController } from './controllers/profile.controller';
import { AuthModule } from '../auth/auth.module';
import { MediaUploadModule } from '../media/media.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserProfile, PhoneVerification]),
    UserModule,
    AuthModule,
    MediaUploadModule,
  ],
  providers: [ProfileService],
  controllers: [ProfileController],
  exports: [ProfileService],
})
export class ProfileModule {}
