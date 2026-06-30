import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChecklistService } from './services/checklist.service';
import { User } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';
import { ChecklistController } from './controllers/checklist.controller';
import { CorporateChecklist } from './entities/corporate-checklist.entity';
import { StudyAbroadChecklist } from './entities/study-abroad-checklist.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, CorporateChecklist, StudyAbroadChecklist]),
    UserModule,
  ],
  providers: [ChecklistService],
  controllers: [ChecklistController],
  exports: [ChecklistService],
})
export class ChecklistModule {}
