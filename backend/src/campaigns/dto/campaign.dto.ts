import { IsString, IsOptional, IsEnum, IsInt, Min, IsArray, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Platform, CampaignStatus, ContentType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateCampaignDto {
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() description: string;
  @ApiProperty() @IsString() niche: string;
  @ApiProperty({ enum: Platform, isArray: true }) @IsArray() @IsEnum(Platform, { each: true }) platforms: Platform[];
  @ApiProperty() @IsInt() @Min(0) budgetMin: number;
  @ApiProperty() @IsInt() @Min(0) budgetMax: number;
  @ApiPropertyOptional() @IsOptional() @IsString() currency?: string;
  @ApiProperty() @IsDateString() deadline: string;
  @ApiProperty({ enum: ContentType }) @IsEnum(ContentType) contentType: ContentType;
  @ApiPropertyOptional() @IsOptional() @IsString() requirements?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() deliverables?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() targetLocation?: string;
}

export class UpdateCampaignDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() niche?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(CampaignStatus) status?: CampaignStatus;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) budgetMin?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) budgetMax?: number;
  @ApiPropertyOptional() @IsOptional() @IsDateString() deadline?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() requirements?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() deliverables?: string[];
}

export class ApplyToCampaignDto {
  @ApiPropertyOptional() @IsOptional() @IsString() message?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) proposedRate?: number;
}
