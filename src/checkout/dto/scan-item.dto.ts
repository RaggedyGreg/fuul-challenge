import { IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class ScanItemDto {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  productCode!: string;
}
