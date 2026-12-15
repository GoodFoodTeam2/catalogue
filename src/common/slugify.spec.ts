import { slugify } from './slugify';

describe('slugify', () => {
  it.each([
    ["Le Comptoir d'Oberkampf", 'le-comptoir-d-oberkampf'],
    ['Sakura Liège', 'sakura-liege'],
    ['  Chez   Marcel !  ', 'chez-marcel'],
    ['Café №1', 'cafe-1'],
    ['***', ''],
  ])('transforme « %s » en « %s »', (text, expected) => {
    expect(slugify(text)).toBe(expected);
  });

  it('limite la longueur sans laisser de tiret final', () => {
    const slug = slugify(`${'a'.repeat(138)} bbb`);

    expect(slug.length).toBeLessThanOrEqual(140);
    expect(slug.endsWith('-')).toBe(false);
  });
});
