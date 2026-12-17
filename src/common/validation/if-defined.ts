import { ValidateIf } from 'class-validator';

export function IfDefined(): PropertyDecorator {
  return ValidateIf((_object, value) => value !== undefined);
}
