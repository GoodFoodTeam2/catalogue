import { Transform } from 'class-transformer';

/** Supprime les espaces autour d'une chaîne. */
export function Trim(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
}
