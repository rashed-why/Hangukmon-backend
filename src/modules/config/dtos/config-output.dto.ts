import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ConfigOutput {
  @Expose()
  @ApiProperty({ description: 'The unique identifier of the configuration' })
  id: string;

  @Expose()
  @ApiProperty({ description: 'The key of the configuration' })
  key: string;

  @Expose()
  @ApiProperty({ description: 'The value of the configuration' })
  value: string;

  @Expose()
  @ApiProperty({ description: 'Description of the configuration' })
  description: string;

  @Expose()
  @ApiProperty({ description: 'Whether the configuration is active' })
  isActive: boolean;

  @Expose()
  @ApiProperty({ description: 'Creation date of the configuration' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ description: 'Last update date of the configuration' })
  updatedAt: Date;
} 