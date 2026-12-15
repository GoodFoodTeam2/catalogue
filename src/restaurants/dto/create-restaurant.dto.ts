import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { OpeningHourInputDto } from './opening-hour-input.dto';
import {
  AddressLineField,
  CentsField,
  DescriptionField,
  EmailField,
  ImageUrlField,
  LatitudeField,
  LongitudeField,
  NameField,
  OptionalAddressLineField,
  PhoneField,
  PostalCodeField,
  PreparationMinutesField,
  PriceRangeField,
  SlugField,
} from './restaurant-fields';

export const MAX_OPENING_HOURS = 28;

export class CreateRestaurantDto {
  @NameField()
  name: string;

  @IsOptional()
  @SlugField()
  slug?: string;

  @IsUUID()
  cityId: string;

  @IsOptional()
  @IsUUID()
  ownerUserId?: string | null;

  @IsOptional()
  @DescriptionField()
  description?: string | null;

  @IsOptional()
  @PhoneField()
  phone?: string | null;

  @IsOptional()
  @EmailField()
  email?: string | null;

  @AddressLineField()
  addressLine1: string;

  @IsOptional()
  @OptionalAddressLineField()
  addressLine2?: string | null;

  @PostalCodeField()
  postalCode: string;

  @LatitudeField()
  latitude: number;

  @LongitudeField()
  longitude: number;

  @IsOptional()
  @ImageUrlField()
  logoUrl?: string | null;

  @IsOptional()
  @ImageUrlField()
  coverImageUrl?: string | null;

  @PriceRangeField()
  priceRange: number;

  @IsOptional()
  @CentsField()
  deliveryFeeCents?: number;

  @IsOptional()
  @CentsField()
  minimumOrderCents?: number;

  @IsOptional()
  @PreparationMinutesField()
  preparationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  cuisineTypeIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_OPENING_HOURS)
  @ValidateNested({ each: true })
  @Type(() => OpeningHourInputDto)
  openingHours?: OpeningHourInputDto[];
}
