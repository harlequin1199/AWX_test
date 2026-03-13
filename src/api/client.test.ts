import { describe, expect, it } from 'vitest';
import { buildCalcPayload } from './client';

describe('buildCalcPayload', () => {
  it('builds a left-to-right request payload', () => {
    expect(buildCalcPayload('forward', '10000', '100000.00')).toEqual({
      pairId: 133,
      inAmount: 10000,
      outAmount: null,
    });
  });

  it('builds a right-to-left request payload', () => {
    expect(buildCalcPayload('reverse', '10000', '100000.25')).toEqual({
      pairId: 133,
      inAmount: null,
      outAmount: 100000.25,
    });
  });
});
