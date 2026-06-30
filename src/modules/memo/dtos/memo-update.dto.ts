import { PartialType } from '@nestjs/swagger';
import { MemoInputDto } from './memo-input.dto';

export class MemoUpdateDto extends PartialType(MemoInputDto) {}
