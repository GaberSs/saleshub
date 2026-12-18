import { describe, it, expect } from 'vitest';
import { brl, initials, monthLabel } from './format';

describe('format', () => {
  it('formats BRL currency', () => {
    expect(brl(1234.5)).toBe('R$\u00a01.234,50');
  });

  it('builds initials from a name', () => {
    expect(initials('Marina Lopes')).toBe('ML');
    expect(initials('Acme')).toBe('A');
  });

  it('labels a month from YYYY-MM', () => {
    expect(monthLabel('2026-01')).toMatch(/jan/i);
  });
});
