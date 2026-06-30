import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScrapService } from './services/scrap.service';
import { ScrapSchool } from './entities/scrap-school.entity';
import { ScrapNotice } from './entities/scrap-notice.entity';
import { UserModule } from '../user/user.module';
import { SchoolModule } from '../school/school.module';
import { ScrapController } from './controllers/scrap.controller';
import { User } from '../user/entities/user.entity';
import { School } from '../school/entities/school.entity';
import { SchoolNotice } from '../school/entities/school_notice.entity';
import { JobNotice } from '../corporate/entities/corporate_job_notice.entity';
import { Corporate } from '../corporate/entities/corporate.entity';
import { ScrapCorporate } from './entities/scrap-corporate.entity';
import { RecentlyViewedNotice } from './entities/recently-viewed-notice.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      School,
      Corporate,
      SchoolNotice,
      ScrapSchool,
      ScrapNotice,
      ScrapCorporate,
      JobNotice,
      RecentlyViewedNotice,
    ]),
    UserModule,
    SchoolModule,
  ],
  providers: [ScrapService],
  controllers: [ScrapController],
  exports: [ScrapService],
})
export class ScrapModule {}
