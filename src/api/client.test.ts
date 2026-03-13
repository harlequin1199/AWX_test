import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculatePairAmount } from './client';

describe('calculatePairAmount', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the calc request and returns the typed AWX response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        inAmount: 10000,
        outAmount: 150000,
        isStraight: true,
        price: ['15', '0.06666667'],
      }),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      calculatePairAmount({
        inAmount: 10000,
        outAmount: null,
      }),
    ).resolves.toEqual({
      inAmount: 10000,
      outAmount: 150000,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    expect(fetchMock).toHaveBeenCalledWith('/b2api/change/user/pair/calc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        serial: 'a7307e89-fbeb-4b28-a8ce-55b7fb3c32aa',
      },
      body: JSON.stringify({
        pairId: 133,
        inAmount: 10000,
        outAmount: null,
      }),
    });
  });
});
