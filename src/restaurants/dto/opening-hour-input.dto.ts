import { IsInt, Matches, Max, Min } from 'class-validator';
import { TIME_PATTERN } from './restaurant-fields';

export class OpeningHourInputDto {
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek: number;

  @Matches(TIME_PATTERN, { message: 'opensAt doit être au format HH:MM' })
  opensAt: string;

  @Matches(TIME_PATTERN, { message: 'closesAt doit être au format HH:MM' })
  closesAt: string;
}
