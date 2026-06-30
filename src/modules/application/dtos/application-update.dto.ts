import { PartialType } from '@nestjs/swagger';
import { SchoolApplicationInputDto } from './school-application-input.dto';
import { JobApplicationInputDto } from './job-application-input.dto';

export class SchoolApplicationUpdateDto extends PartialType(
  SchoolApplicationInputDto,
) {}

export class JobApplicationUpdateDto extends PartialType(
  JobApplicationInputDto,
) {}
