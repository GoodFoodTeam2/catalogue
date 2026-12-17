import { Brackets } from 'typeorm';
import { escapeLikePattern } from './escape-like-pattern';

export const FUZZY_SEARCH_THRESHOLD = 0.5;
export const FUZZY_SEARCH_MIN_LENGTH = 4;

export function matchesName(
  column: string,
  search: string,
  parameterPrefix: string,
): Brackets {
  return new Brackets((match) => {
    match.where(
      `unaccent(${column}) ILIKE unaccent(:${parameterPrefix}Pattern)`,
      {
        [`${parameterPrefix}Pattern`]: `%${escapeLikePattern(search)}%`,
      },
    );

    if (search.length >= FUZZY_SEARCH_MIN_LENGTH) {
      match.orWhere(
        `word_similarity(unaccent(:${parameterPrefix}Term), unaccent(${column})) >= :${parameterPrefix}Threshold`,
        {
          [`${parameterPrefix}Term`]: search,
          [`${parameterPrefix}Threshold`]: FUZZY_SEARCH_THRESHOLD,
        },
      );
    }
  });
}
