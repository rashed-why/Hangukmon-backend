import { PartialType } from '@nestjs/swagger';
import { SchoolImageInputDto } from './school-image-input.dto';

export class SchoolImageUpdateDto extends PartialType(SchoolImageInputDto) {}
