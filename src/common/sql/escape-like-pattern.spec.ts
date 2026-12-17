import { escapeLikePattern } from './escape-like-pattern';

describe('escapeLikePattern', () => {
  it('laisse un texte ordinaire inchangé', () => {
    expect(escapeLikePattern('crème brûlée')).toBe('crème brûlée');
  });

  it('neutralise les jokers % et _', () => {
    expect(escapeLikePattern('100%_bio')).toBe('100\\%\\_bio');
  });

  it('neutralise l’antislash', () => {
    expect(escapeLikePattern('a\\b')).toBe('a\\\\b');
  });
});
