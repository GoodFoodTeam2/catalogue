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
import { IfDefined } from '../../common/validation/if-defined';
import { MAX_OPENING_HOURS } from './create-restaurant.dto';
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

export class UpdateRestaurantDto {
  @IfDefined()
  @NameField()
  name?: string;

  @IfDefined()
  @SlugField()
  slug?: string;

  @IfDefined()
  @IsUUID()
  cityId?: string;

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

  @IfDefined()
  @AddressLineField()
  addressLine1?: string;

  @IsOptional()
  @OptionalAddressLineField()
  addressLine2?: string | null;

  @IfDefined()
  @PostalCodeField()
  postalCode?: string;

  @IfDefined()
  @LatitudeField()
  latitude?: number;

  @IfDefined()
  @LongitudeField()
  longitude?: number;

  @IsOptional()
  @ImageUrlField()
  logoUrl?: string | null;

  @IsOptional()
  @ImageUrlField()
  coverImageUrl?: string | null;

  @IfDefined()
  @PriceRangeField()
  priceRange?: number;

  @IfDefined()
  @CentsField()
  deliveryFeeCents?: number;

  @IfDefined()
  @CentsField()
  minimumOrderCents?: number;

  @IfDefined()
  @PreparationMinutesField()
  preparationMinutes?: number;

  @IfDefined()
  @IsBoolean()
  isActive?: boolean;

  @IfDefined()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  cuisineTypeIds?: string[];

  @IfDefined()
  @IsArray()
  @ArrayMaxSize(MAX_OPENING_HOURS)
  @ValidateNested({ each: true })
  @Type(() => OpeningHourInputDto)
  openingHours?: OpeningHourInputDto[];
}
