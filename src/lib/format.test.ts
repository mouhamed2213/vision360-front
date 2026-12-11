import { describe, expect, it } from 'vitest';
import { formatXof } from './format';

describe('formatXof', () => {
  it('formate un montant entier en FCFA sans décimales', () => {
    const result = formatXof(12500);
    expect(result.replace(/\s+/g, ' ')).toBe('12 500 FCFA');
  });

  it('gère zéro correctement', () => {
    expect(formatXof(0).replace(/\s+/g, ' ')).toBe('0 FCFA');
  });
});
