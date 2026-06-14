import {
  IsEnum,
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  IsPositive,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CollaborationStatus, ContentType, Platform } from '@prisma/client';

export class UpdateStatusDto {
  @ApiProperty({ enum: CollaborationStatus })
  @IsEnum(CollaborationStatus)
  status: CollaborationStatus;
}

export class CreateMilestoneDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsDateString()
  dueDate: string;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  amount: number;
}

export class SubmitContentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiProperty({ enum: ContentType })
  @IsEnum(ContentType)
  type: ContentType;

  @ApiProperty({ enum: Platform })
  @IsEnum(Platform)
  platform: Platform;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  caption?: string;
}
