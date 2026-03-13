import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';

import { convertFromPrimary, convertFromSecondary } from './converter';
import {
  normalizeAmount,
  parseLooseDecimal,
  toPercentInRange,
} from './normalizeAmount';

describe('normalizeAmount', () => {
  it('clamps empty values to the minimum', () => {
    expect(
      normalizeAmount('', {
        min: '10000',
        max: '70000000',
        step: '100',
      }).toFixed(0),
    ).toBe('10000');
  });

  it('rounds to the nearest valid step inside the range', () => {
    expect(
      normalizeAmount('10049', {
        min: '10000',
        max: '70000000',
        step: '100',
      }).toFixed(0),
    ).toBe('10000');

    expect(
      normalizeAmount('10050', {
        min: '10000',
        max: '70000000',
        step: '100',
      }).toFixed(0),
    ).toBe('10100');
  });

  it('supports decimal steps without floating point drift', () => {
    expect(
      normalizeAmount('12.345', {
        min: '0.01',
        max: '1000',
        step: '0.01',
      }).toFixed(2),
    ).toBe('12.35');
  });

  it('renders exact progress percent inside the range', () => {
    expect(
      toPercentInRange('40000', {
        min: '10000',
        max: '70000',
      }).toFixed(6),
    ).toBe('50.000000');
  });
});

describe('parseLooseDecimal', () => {
  it('accepts either dot or comma as the decimal separator', () => {
    expect(parseLooseDecimal('1234.56')?.equals(new Decimal('1234.56'))).toBe(true);
    expect(parseLooseDecimal('1234,56')?.equals(new Decimal('1234.56'))).toBe(true);
  });

  it('treats the last dot or comma as the decimal separator', () => {
    expect(parseLooseDecimal('1,234.56')?.equals(new Decimal('1234.56'))).toBe(true);
    expect(parseLooseDecimal('1.234,56')?.equals(new Decimal('1234.56'))).toBe(true);
  });

  it('strips grouping separators used in pasted values', () => {
    expect(parseLooseDecimal("12 345`678'90,12")?.equals(new Decimal('1234567890.12'))).toBe(
      true,
    );
  });

  it('returns null when no decimal value can be recovered', () => {
    expect(parseLooseDecimal('')).toBeNull();
    expect(parseLooseDecimal('abc')).toBeNull();
    expect(parseLooseDecimal('--1')).toBeNull();
  });
});

describe('local converter', () => {
  it('multiplies the left amount by ten', () => {
    expect(convertFromPrimary('10').toFixed(2)).toBe('100.00');
  });

  it('divides the right amount by ten', () => {
    expect(convertFromSecondary('125.5').toFixed(2)).toBe('12.55');
  });
});
