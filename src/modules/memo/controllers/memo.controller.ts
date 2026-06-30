import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Post,
  Delete,
  UseGuards,
  ParseUUIDPipe,
  Query,
  UseInterceptors,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiParam,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { MemoInputDto } from '../dtos/memo-input.dto';
import { MemoUpdateDto } from '../dtos/memo-update.dto';
import { MemoOutputDto } from '../dtos/memo-output.dto';
import { MemoService } from '../services/memo.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { I18nService } from 'nestjs-i18n';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import {
  buildPaginatedResponse,
  PaginatedResponse,
} from '../../common/helpers/pagination.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';

@ApiTags('Memo')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('memo')
export class MemoController {
  constructor(
    private readonly service: MemoService,
    private readonly i18n: I18nService,
  ) {}

  @Get(':userId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Fetch paginated memos for the authenticated user',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  @ApiParam({ name: 'userId', type: 'string', format: 'uuid' })
  async findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<ResponseDto<PaginatedResponse<MemoOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [memos, total] = await this.service.findAll(
        userId,
        pageNum,
        limitNum,
        sortBy,
        orderDirection,
      );

      const paginatedData = buildPaginatedResponse(
        memos,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'memo.messages.fetchSuccess',
        paginatedData,
      );
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        this.i18n.translate('memo.messages.fetchFailed'),
      );
    }
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create a new memo' })
  @UseInterceptors(AnyFilesInterceptor())
  async create(
    @Body() dto: MemoInputDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<MemoOutputDto>> {
    try {
      const memo = await this.service.create(dto, user.id);
      return generateSuccessResponse(
        this.i18n,
        'memo.messages.createSuccess',
        memo,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'memo.messages.createFailed',
      );
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch a memo by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<MemoOutputDto>> {
    try {
      const memo = await this.service.findOne(id);
      return generateSuccessResponse(
        this.i18n,
        'memo.messages.fetchSuccess',
        memo,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'memo.messages.fetchFailed',
      );
    }
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update a memo' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MemoUpdateDto,
  ): Promise<ResponseDto<MemoOutputDto>> {
    try {
      const memo = await this.service.update(id, dto);
      return generateSuccessResponse(
        this.i18n,
        'memo.messages.updateSuccess',
        memo,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'memo.messages.updateFailed',
      );
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a memo by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.remove(id);
      return generateSuccessResponse(
        this.i18n,
        'memo.messages.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'memo.messages.deleteFailed',
      );
    }
  }
}
