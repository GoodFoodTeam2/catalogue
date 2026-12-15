import { applyDecorators } from '@nestjs/common';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/transformers/query-params';
import { E164_PATTERN } from '../../suppliers/dto/create-supplier.dto';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_PREPARATION_MINUTES = 240;

export const NameField = () =>
  applyDecorators(Trim(), IsString(), IsNotEmpty(), MaxLength(120));

export const SlugField = () =>
  applyDecorators(
    Trim(),
    IsString(),
    MaxLength(140),
    Matches(SLUG_PATTERN, {
      message:
        'slug doit contenir des minuscules, des chiffres et des tirets (smash-capitole)',
    }),
  );

export const DescriptionField = () =>
  applyDecorators(Trim(), IsString(), MaxLength(2000));

export const PhoneField = () =>
  applyDecorators(
    Trim(),
    Matches(E164_PATTERN, {
      message: 'phone doit être au format E.164 (+33199001234)',
    }),
  );

export const EmailField = () =>
  applyDecorators(Trim(), IsEmail(), MaxLength(254));

export const AddressLineField = () =>
  applyDecorators(Trim(), IsString(), IsNotEmpty(), MaxLength(200));

export const OptionalAddressLineField = () =>
  applyDecorators(Trim(), IsString(), MaxLength(200));

export const PostalCodeField = () =>
  applyDecorators(Trim(), IsString(), IsNotEmpty(), MaxLength(10));

export const LatitudeField = () =>
  applyDecorators(IsNumber({ maxDecimalPlaces: 6 }), Min(-90), Max(90));

export const LongitudeField = () =>
  applyDecorators(IsNumber({ maxDecimalPlaces: 6 }), Min(-180), Max(180));

export const ImageUrlField = () =>
  applyDecorators(
    Trim(),
    IsUrl({ protocols: ['http', 'https'], require_protocol: true }),
    MaxLength(500),
  );

export const PriceRangeField = () => applyDecorators(IsInt(), Min(1), Max(3));

export const CentsField = () => applyDecorators(IsInt(), Min(0));

export const PreparationMinutesField = () =>
  applyDecorators(IsInt(), Min(1), Max(MAX_PREPARATION_MINUTES));
