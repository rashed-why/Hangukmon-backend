import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CorporateService } from './services/corporate.service';
import { CorporateNoticeService } from './services/corporate_job_notice.service';
import { Corporate } from './entities/corporate.entity';
import { User } from '../user/entities/user.entity';
import { ScrapNotice } from '../scrap/entities/scrap-notice.entity';
import { ScrapCorporate } from '../scrap/entities/scrap-corporate.entity';
import { JobNotice } from './entities/corporate_job_notice.entity';
import { RecentlyViewedNotice } from '../scrap/entities/recently-viewed-notice.entity';
import { CorporateController } from './controllers/corporate.controller';
import { CorporateNoticeController } from './controllers/corporate_job_notice.controller';
import { MediaUploadModule } from '../media/media.module';
import { UserModule } from '../user/user.module';
import { School } from '../school/entities/school.entity';
import { SchoolNotice } from '../school/entities/school_notice.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Corporate,
      JobNotice,
      RecentlyViewedNotice,
      ScrapNotice,
      ScrapCorporate,
      School,
      SchoolNotice,
    ]),
    MediaUploadModule,
    UserModule,
  ],
  providers: [CorporateService, CorporateNoticeService],
  controllers: [CorporateController, CorporateNoticeController],
  exports: [CorporateService, CorporateNoticeService],
})
export class CorporateModule {}
