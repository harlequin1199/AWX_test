import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useExchangeQuote,
  type ExchangeRange,
} from './useExchangeQuote';

const { calculatePairAmount } = vi.hoisted(() => ({
  calculatePairAmount: vi.fn(),
}));

vi.mock('../../../api/client', async () => {
  const actual = await vi.importActual<typeof import('../../../api/client')>(
    '../../../api/client',
  );

  return {
    ...actual,
    calculatePairAmount,
  };
});

const primaryRange: ExchangeRange = {
  min: '10000',
  max: '70000000',
  step: '100',
};

const fallbackSecondaryRange: ExchangeRange = {
  min: '10000.00',
  max: '70000000.00',
  step: '0.01',
};

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

describe('useExchangeQuote', () => {
  beforeEach(() => {
    calculatePairAmount.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads the initial quote on mount', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    const { result } = renderHook(() =>
      useExchangeQuote({
        primaryRange,
        fallbackSecondaryRange,
      }),
    );

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledWith({
        inAmount: 10000,
        outAmount: null,
      });
    });

    await waitFor(() => {
      expect(result.current.secondaryValue).toBe('150000.00');
    });
  });

  it('ignores stale responses from older requests', async () => {
    vi.useFakeTimers();
    let resolveInitial: ((value: typeof startupResponse) => void) | undefined;
    let resolveLatest: ((value: typeof startupResponse) => void) | undefined;

    calculatePairAmount
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveInitial = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveLatest = resolve;
          }),
      );

    const { result } = renderHook(() =>
      useExchangeQuote({
        primaryRange,
        fallbackSecondaryRange,
      }),
    );

    await act(async () => {
      result.current.commitPrimaryValue('20000');
    });

    await vi.advanceTimersByTimeAsync(1000);

    await act(async () => {
      resolveLatest?.({
        ...startupResponse,
        inAmount: 20000,
        outAmount: 300000,
      });
      await Promise.resolve();
    });

    expect(result.current.primaryValue).toBe('20000');
    expect(result.current.secondaryValue).toBe('300000.00');

    await act(async () => {
      resolveInitial?.(startupResponse);
      await Promise.resolve();
    });

    expect(result.current.primaryValue).toBe('20000');
    expect(result.current.secondaryValue).toBe('300000.00');
  });

  it('throttles recalculation requests to one per second', async () => {
    vi.useFakeTimers();
    calculatePairAmount.mockResolvedValue(startupResponse);

    renderHook(() =>
      useExchangeQuote({
        primaryRange,
        fallbackSecondaryRange,
      }),
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);
  });
});
