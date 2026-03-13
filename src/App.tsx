import { useEffect, useRef, useState } from 'react';
import Decimal from 'decimal.js';
import { Alert, Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import {
  calculatePairAmount,
  type CalcDirection,
  type CalcResponse,
} from './api/client';
import { AmountField } from './features/exchange/components/AmountField';
import { ProgressScale } from './features/exchange/components/ProgressScale';
import { useEditableAmount } from './features/exchange/hooks/useEditableAmount';
import {
  normalizeAmount,
  parseLooseDecimal,
  toPercentInRange,
} from './features/exchange/lib/normalizeAmount';

const primaryRange = {
  min: '10000',
  max: '70000000',
  step: '100',
};

const fallbackSecondaryRange = {
  min: new Decimal(primaryRange.min).toFixed(2),
  max: new Decimal(primaryRange.max).toFixed(2),
  step: '0.01',
};

type SecondaryRange = typeof fallbackSecondaryRange;

type RecalculationJob = {
  direction: CalcDirection;
  nextValue: string;
  rangeOverride: SecondaryRange;
};

function formatPrimaryValue(nextValue: Decimal.Value) {
  return normalizeAmount(nextValue, primaryRange).toString();
}

function formatSecondaryValue(nextValue: Decimal.Value, secondaryRange: SecondaryRange) {
  return normalizeAmount(nextValue, secondaryRange).toFixed(2);
}

function deriveSecondaryRange(price: CalcResponse['price']): SecondaryRange {
  const rate = new Decimal(price[0]);

  return {
    min: rate.mul(primaryRange.min).toFixed(2),
    max: rate.mul(primaryRange.max).toFixed(2),
    step: '0.01',
  };
}

function App() {
  const [primaryValue, setPrimaryValue] = useState(primaryRange.min);
  const [secondaryRange, setSecondaryRange] = useState(fallbackSecondaryRange);
  const [secondaryValue, setSecondaryValue] = useState(fallbackSecondaryRange.min);
  const [isUpdatingQuote, setIsUpdatingQuote] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const cooldownTimeoutRef = useRef<number | null>(null);
  const lastRequestAtRef = useRef<number>(0);
  const latestJobRef = useRef<RecalculationJob | null>(null);
  const requestIdRef = useRef(0);

  const primaryPercent = toPercentInRange(primaryValue, primaryRange).toFixed(2);
  const secondaryPercent = toPercentInRange(secondaryValue, secondaryRange).toFixed(2);

  const applyCalcResponse = (response: CalcResponse) => {
    const nextSecondaryRange = deriveSecondaryRange(response.price);

    setPrimaryValue(formatPrimaryValue(response.inAmount));
    setSecondaryRange(nextSecondaryRange);
    setSecondaryValue(formatSecondaryValue(response.outAmount, nextSecondaryRange));
  };

  const startRequest = async (job: RecalculationJob, requestId: number) => {
    try {
      const response =
        job.direction === 'forward'
          ? await calculatePairAmount({
              inAmount: Number(formatPrimaryValue(job.nextValue)),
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

      setApiError(error instanceof Error ? error.message : 'Unknown API request error');
    } finally {
      if (requestId === requestIdRef.current) {
        setIsUpdatingQuote(false);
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
    const normalizedPrimary = formatPrimaryValue(nextValue);
    setPrimaryValue(normalizedPrimary);
    scheduleRecalculation('forward', normalizedPrimary);
  };

  const commitSecondaryValue = (nextValue: string) => {
    const normalizedSecondary = formatSecondaryValue(nextValue, secondaryRange);
    setSecondaryValue(normalizedSecondary);
    scheduleRecalculation('reverse', normalizedSecondary);
  };

  const primaryInput = useEditableAmount({
    committedValue: primaryValue,
    parse: parseLooseDecimal,
    normalize: formatPrimaryValue,
    onCommit: commitPrimaryValue,
  });

  const secondaryInput = useEditableAmount({
    committedValue: secondaryValue,
    parse: parseLooseDecimal,
    normalize: (nextValue) => formatSecondaryValue(nextValue, secondaryRange),
    onCommit: commitSecondaryValue,
  });

  const handlePrimaryPercent = (percent: number) => {
    const min = new Decimal(primaryRange.min);
    const max = new Decimal(primaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    commitPrimaryValue(nextValue.toString());
  };

  const handleSecondaryPercent = (percent: number) => {
    const min = new Decimal(secondaryRange.min);
    const max = new Decimal(secondaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    commitSecondaryValue(nextValue.toString());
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

  return (
    <main className="app-shell">
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 1400,
          p: { xs: 2, md: 4, xl: 6 },
          borderRadius: 6,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          boxShadow: '0 20px 60px rgba(28, 49, 84, 0.12)',
        }}
      >
        <Stack spacing={4}>
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.12em' }}
            >
              Exchange form preview
            </Typography>
            <Typography variant="h3" sx={{ mt: 1, fontWeight: 700 }}>
              Минимальная версия формы расчета
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5 }}>
              Форма вызывает AWX API только после коммита значения, чтобы сохранить
              удобный ввод и не делать запросы на каждый символ.
            </Typography>
          </Box>

          <Stack spacing={1.5}>
            {isUpdatingQuote && (
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CircularProgress size={18} />
                <Typography variant="body2">Updating quote...</Typography>
              </Stack>
            )}

            {apiError && <Alert severity="error">{apiError}</Alert>}
          </Stack>

          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={3}
            useFlexGap
            sx={{ alignItems: 'stretch' }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <AmountField
                label="Отдаю"
                value={primaryInput.displayValue}
                min={primaryRange.min}
                max={primaryRange.max}
                step={primaryRange.step}
                onChange={primaryInput.setDisplayValue}
                onBlur={primaryInput.commitValue}
                disabled={isUpdatingQuote}
                scale={
                  <ProgressScale
                    percent={primaryPercent}
                    onSelectPercent={handlePrimaryPercent}
                    onIncrement={() =>
                      commitPrimaryValue(
                        new Decimal(primaryValue).plus(primaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      commitPrimaryValue(
                        new Decimal(primaryValue).minus(primaryRange.step).toString(),
                      )
                    }
                    disabled={isUpdatingQuote}
                  />
                }
              />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <AmountField
                label="Получаю"
                value={secondaryInput.displayValue}
                min={secondaryRange.min}
                max={secondaryRange.max}
                step={secondaryRange.step}
                onChange={secondaryInput.setDisplayValue}
                onBlur={secondaryInput.commitValue}
                disabled={isUpdatingQuote}
                scale={
                  <ProgressScale
                    percent={secondaryPercent}
                    onSelectPercent={handleSecondaryPercent}
                    onIncrement={() =>
                      commitSecondaryValue(
                        new Decimal(secondaryValue).plus(secondaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      commitSecondaryValue(
                        new Decimal(secondaryValue).minus(secondaryRange.step).toString(),
                      )
                    }
                    disabled={isUpdatingQuote}
                  />
                }
              />
            </Box>
          </Stack>
        </Stack>
      </Paper>
    </main>
  );
}

export default App;
