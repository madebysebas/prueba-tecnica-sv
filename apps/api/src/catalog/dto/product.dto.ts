import {
  IsString,
  MinLength,
  Matches,
  IsISO8601,
  IsOptional,
} from 'class-validator';

export class UpsertProductDto {
  @IsString()
  @Matches(/^\d{12}$/, {
    message: 'upcCode debe ser un número de exactamente 12 dígitos',
  })
  upcCode: string;

  @IsString()
  @MinLength(1, { message: 'upcDescription es obligatorio' })
  upcDescription: string;

  @IsString()
  @MinLength(1, { message: 'categoryCode es obligatorio' })
  categoryCode: string;

  @IsString()
  @MinLength(1, { message: 'subCategoryCode es obligatorio' })
  subCategoryCode: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  dateAdded?: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  updatedDate?: string;

  @IsOptional()
  @IsString()
  addedBy?: string;

  @IsOptional()
  @IsString()
  modifiedBy?: string;
}
