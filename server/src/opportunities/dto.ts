import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';
import { Stage } from '@prisma/client';

export class CreateOpportunityDto {
  @ApiProperty() @IsString() @MinLength(2) title: string;
  @ApiProperty() @IsString() clientId: string;
  @ApiProperty() @IsString() sellerId: string;
  @ApiProperty() @IsNumber() @IsPositive() value: number;
  @ApiProperty({ enum: Stage }) @IsEnum(Stage) stage: Stage;
  @ApiProperty() @IsDateString() closeDate: string;
}

export class UpdateOpportunityDto extends PartialType(CreateOpportunityDto) {}

export class MoveOpportunityDto {
  @ApiProperty({ enum: Stage }) @IsEnum(Stage) stage: Stage;
}

export class QueryOpportunityDto {
  @ApiPropertyOptional({ enum: Stage }) @IsOptional() @IsEnum(Stage) stage?: Stage;
}
