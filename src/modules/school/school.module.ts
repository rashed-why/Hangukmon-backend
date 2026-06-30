import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchoolService } from './services/school.service';
import { SchoolNoticeService } from './services/school-notice.service';
import { School } from './entities/school.entity';
import { SchoolImage } from './entities/school_image.entity';
import { SchoolNotice } from './entities/school_notice.entity';
import { ScrapNotice } from '../scrap/entities/scrap-notice.entity';
import { ScrapSchool } from '../scrap/entities/scrap-school.entity';
import { RecentlyViewedNotice } from '../scrap/entities/recently-viewed-notice.entity';
import { SchoolController } from './controllers/school.controller';
import { SchoolNoticeController } from './controllers/school-notice.controller';
import { MediaUploadModule } from '../media/media.module';
import { UserModule } from '../user/user.module';
import { Corporate } from '../corporate/entities/corporate.entity';
import { JobNotice } from '../corporate/entities/corporate_job_notice.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Corporate,
      JobNotice,
      School,
      SchoolImage,
      SchoolNotice,
      ScrapNotice,
      ScrapSchool,
      RecentlyViewedNotice,
    ]),
    MediaUploadModule,
    UserModule,
  ],
  providers: [SchoolService, SchoolNoticeService],
  controllers: [SchoolController, SchoolNoticeController],
  exports: [SchoolService, SchoolNoticeService],
})
export class SchoolModule {}
