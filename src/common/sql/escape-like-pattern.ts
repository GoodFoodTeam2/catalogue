/** Neutralise les caractères spéciaux de LIKE (`%`, `_`, `\`) saisis par l'utilisateur. */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}
