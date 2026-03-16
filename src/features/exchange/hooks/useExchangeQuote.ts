import { useEffect, useRef, useState } from 'react';
import Decimal from 'decimal.js';
import {
  calculatePairAmount,
  type CalcDirection,
  type CalcResponse,
} from '../../../api/client';
import {
  normalizeAmount,
  toPercentInRange,
} from '../lib/normalizeAmount';

export type ExchangeRange = {
  min: string;
  max: string;
  step: string;
};

type UseExchangeQuoteOptions = {
  primaryRange: ExchangeRange;
  fallbackSecondaryRange: ExchangeRange;
};

type RecalculationJob = {
  direction: CalcDirection;
  nextValue: string;
  rangeOverride: ExchangeRange;
};

function formatPrimaryValue(nextValue: Decimal.Value, primaryRange: ExchangeRange) {
  return normalizeAmount(nextValue, primaryRange).toString();
}

function formatSecondaryValue(nextValue: Decimal.Value, secondaryRange: ExchangeRange) {
  return normalizeAmount(nextValue, secondaryRange).toFixed(2);
}

function deriveSecondaryRange(
  price: CalcResponse['price'],
  primaryRange: ExchangeRange,
): ExchangeRange {
  const rate = new Decimal(price[0]);

  return {
    min: rate.mul(primaryRange.min).toFixed(2),
    max: rate.mul(primaryRange.max).toFixed(2),
    step: '0.01',
  };
}

function valueFromPercent(
  percent: number,
  range: Pick<ExchangeRange, 'min' | 'max'>,
) {
  const min = new Decimal(range.min);
  const max = new Decimal(range.max);
  const normalizedPercent = Math.min(100, Math.max(0, percent));

  return min.plus(max.minus(min).mul(normalizedPercent).div(100));
}

export function useExchangeQuote({
  primaryRange,
  fallbackSecondaryRange,
}: UseExchangeQuoteOptions) {
  const [primaryValue, setPrimaryValue] = useState(primaryRange.min);
  const [secondaryRange, setSecondaryRange] = useState(fallbackSecondaryRange);
  const [secondaryValue, setSecondaryValue] = useState('');
  const [hasInitialQuote, setHasInitialQuote] = useState(false);
  const [isUpdatingQuote, setIsUpdatingQuote] = useState(false);
  const [apiError, setApiError] = useState<Error | null>(null);
  const [pendingDirection, setPendingDirection] = useState<CalcDirection | null>(null);

  const cooldownTimeoutRef = useRef<number | null>(null);
  const lastRequestAtRef = useRef<number>(0);
  const latestJobRef = useRef<RecalculationJob | null>(null);
  const requestIdRef = useRef(0);

  const primaryPercent = toPercentInRange(primaryValue, primaryRange).toFixed(2);
  const secondaryPercent = hasInitialQuote
    ? toPercentInRange(secondaryValue, secondaryRange).toFixed(2)
    : '0.00';

  const applyCalcResponse = (response: CalcResponse) => {
    const nextSecondaryRange = deriveSecondaryRange(response.price, primaryRange);

    setPrimaryValue(formatPrimaryValue(response.inAmount, primaryRange));
    setSecondaryRange(nextSecondaryRange);
    setSecondaryValue(formatSecondaryValue(response.outAmount, nextSecondaryRange));
    setHasInitialQuote(true);
  };

  const startRequest = async (job: RecalculationJob, requestId: number) => {
    try {
      const response =
        job.direction === 'forward'
          ? await calculatePairAmount({
              inAmount: Number(formatPrimaryValue(job.nextValue, primaryRange)),
              outAmount: null,
            })
          : await calculatePairAmount({
              inAmount: null,
              outAmount: Number(formatSecondaryValue(job.nextValue, job.rangeOverride)),
            });

      if (requestId !== requestIdRef.current) {
        return;
      }

      applyCalcResponse(response);
      setApiError(null);
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setApiError(error instanceof Error ? error : new Error('Unknown API request error'));
    } finally {
      if (requestId === requestIdRef.current) {
        setIsUpdatingQuote(false);
        setPendingDirection(null);
      }
    }
  };

  const scheduleRecalculation = (
    direction: CalcDirection,
    nextValue: string,
    rangeOverride = secondaryRange,
  ) => {
    latestJobRef.current = {
      direction,
      nextValue,
      rangeOverride,
    };
    requestIdRef.current += 1;
    setApiError(null);
    setIsUpdatingQuote(true);
    setPendingDirection(direction);

    if (cooldownTimeoutRef.current !== null) {
      window.clearTimeout(cooldownTimeoutRef.current);
      cooldownTimeoutRef.current = null;
    }

    const requestId = requestIdRef.current;
    const waitMs = Math.max(0, lastRequestAtRef.current + 1000 - Date.now());

    const runJob = () => {
      const currentJob = latestJobRef.current;

      if (!currentJob || requestId !== requestIdRef.current) {
        return;
      }

      lastRequestAtRef.current = Date.now();
      void startRequest(currentJob, requestId);
    };

    if (waitMs === 0) {
      runJob();
      return;
    }

    cooldownTimeoutRef.current = window.setTimeout(() => {
      cooldownTimeoutRef.current = null;
      runJob();
    }, waitMs);
  };

  const commitPrimaryValue = (nextValue: string) => {
    const normalizedPrimary = formatPrimaryValue(nextValue, primaryRange);

    setPrimaryValue(normalizedPrimary);
    scheduleRecalculation('forward', normalizedPrimary);
  };

  const commitSecondaryValue = (nextValue: string) => {
    const normalizedSecondary = formatSecondaryValue(nextValue, secondaryRange);

    setSecondaryValue(normalizedSecondary);
    scheduleRecalculation('reverse', normalizedSecondary);
  };

  const commitPrimaryPercent = (percent: number) => {
    const nextValue = valueFromPercent(percent, primaryRange);
    const normalizedPrimary = formatPrimaryValue(nextValue, primaryRange);

    setPrimaryValue(normalizedPrimary);
    scheduleRecalculation('forward', normalizedPrimary);
  };

  const commitSecondaryPercent = (percent: number) => {
    const nextValue = valueFromPercent(percent, secondaryRange);
    const normalizedSecondary = formatSecondaryValue(nextValue, secondaryRange);

    setSecondaryValue(normalizedSecondary);
    scheduleRecalculation('reverse', normalizedSecondary);
  };

  useEffect(() => {
    scheduleRecalculation('forward', primaryRange.min, fallbackSecondaryRange);

    return () => {
      if (cooldownTimeoutRef.current !== null) {
        window.clearTimeout(cooldownTimeoutRef.current);
      }
    };
    // Run once on first render to initialize the API-backed quote.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    apiError,
    commitPrimaryPercent,
    commitPrimaryValue,
    commitSecondaryPercent,
    commitSecondaryValue,
    hasInitialQuote,
    isUpdatingQuote,
    pendingDirection,
    primaryPercent,
    primaryRange,
    primaryValue,
    secondaryPercent,
    secondaryRange,
    secondaryValue,
  };
}
