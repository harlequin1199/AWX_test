import { useEffect, useRef, useState } from 'react';
import Decimal from 'decimal.js';
import { Box, Stack, Typography } from '@mui/material';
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
import { exchangeTokens } from './features/exchange/theme/tokens';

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

const giveLabel = 'RUB';
const receiveLabel = 'USDT';
const rowLayoutQuery = `@media (min-width:${exchangeTokens.breakpoints.rowMin})`;
const wideLayoutQuery = `@media (min-width:${exchangeTokens.breakpoints.wideMin})`;
const amountFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function getAnimatedStop(percent: Decimal.Value) {
  const percentValue = new Decimal(percent);

  if (percentValue.lte(25)) {
    return 25;
  }

  if (percentValue.lte(50)) {
    return 50;
  }

  if (percentValue.lte(75)) {
    return 75;
  }

  return 100;
}

function formatRangeValue(value: string) {
  return amountFormatter.format(Number(value));
}

function App() {
  const [primaryValue, setPrimaryValue] = useState(primaryRange.min);
  const [secondaryRange, setSecondaryRange] = useState(fallbackSecondaryRange);
  const [secondaryValue, setSecondaryValue] = useState('');
  const [hasInitialQuote, setHasInitialQuote] = useState(false);
  const [isUpdatingQuote, setIsUpdatingQuote] = useState(false);
  const [apiError, setApiError] = useState<Error | null>(null);
  const [pendingDirection, setPendingDirection] = useState<CalcDirection | null>(null);
  const [presetAnimationToken, setPresetAnimationToken] = useState(0);
  const [presetAnimatedStop, setPresetAnimatedStop] = useState<number | null>(null);
  const [previewPercent, setPreviewPercent] = useState<string | null>(null);

  const cooldownTimeoutRef = useRef<number | null>(null);
  const lastRequestAtRef = useRef<number>(0);
  const latestJobRef = useRef<RecalculationJob | null>(null);
  const requestIdRef = useRef(0);

  const primaryPercent = toPercentInRange(primaryValue, primaryRange).toFixed(2);
  const secondaryPercent = hasInitialQuote
    ? toPercentInRange(secondaryValue, secondaryRange).toFixed(2)
    : '0.00';

  const applyCalcResponse = (response: CalcResponse) => {
    const nextSecondaryRange = deriveSecondaryRange(response.price);

    setPrimaryValue(formatPrimaryValue(response.inAmount));
    setSecondaryRange(nextSecondaryRange);
    setSecondaryValue(formatSecondaryValue(response.outAmount, nextSecondaryRange));
    setHasInitialQuote(true);
    setPreviewPercent(null);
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

      setApiError(error instanceof Error ? error : new Error('Unknown API request error'));
      setPreviewPercent(null);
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
    const normalizedPrimary = formatPrimaryValue(nextValue);
    const nextPercent = toPercentInRange(normalizedPrimary, primaryRange).toFixed(2);
    setPresetAnimatedStop(getAnimatedStop(nextPercent));
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(nextPercent);
    setPrimaryValue(normalizedPrimary);
    scheduleRecalculation('forward', normalizedPrimary);
  };

  const commitSecondaryValue = (nextValue: string) => {
    const normalizedSecondary = formatSecondaryValue(nextValue, secondaryRange);
    const nextPercent = toPercentInRange(normalizedSecondary, secondaryRange).toFixed(2);
    setPresetAnimatedStop(getAnimatedStop(nextPercent));
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(nextPercent);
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

  const isSecondaryDisabled = isUpdatingQuote || !hasInitialQuote;
  const isInitialQuotePending = isUpdatingQuote && !hasInitialQuote;
  const primaryHelperText = `Enter ${formatRangeValue(primaryRange.min)} to ${formatRangeValue(primaryRange.max)} ${giveLabel} in steps of ${formatRangeValue(primaryRange.step)}. We'll normalize it after blur or Enter.`;
  const secondaryHelperText = hasInitialQuote
    ? `Current range ${formatRangeValue(secondaryRange.min)} to ${formatRangeValue(secondaryRange.max)} ${receiveLabel}. Decimals are allowed, and we'll normalize the amount after blur or Enter.`
    : `Decimals are allowed. We'll normalize the amount after blur or Enter once the quote is ready.`;
  const primaryStatusText =
    isUpdatingQuote && hasInitialQuote && pendingDirection === 'forward'
      ? 'Updating the quote...'
      : undefined;
  const secondaryStatusText = isInitialQuotePending
    ? 'Loading the first quote...'
    : isUpdatingQuote && hasInitialQuote && pendingDirection === 'reverse'
      ? 'Updating the quote...'
      : undefined;
  const userErrorMessage = apiError
    ? "We couldn't update the quote right now. Please wait a moment or change the amount and try again."
    : null;

  const handlePrimaryPercent = (percent: number) => {
    const min = new Decimal(primaryRange.min);
    const max = new Decimal(primaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    setPresetAnimatedStop(percent);
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(percent.toFixed(2));
    const normalizedPrimary = formatPrimaryValue(nextValue);
    setPrimaryValue(normalizedPrimary);
    scheduleRecalculation('forward', normalizedPrimary);
  };

  const handleSecondaryPercent = (percent: number) => {
    const min = new Decimal(secondaryRange.min);
    const max = new Decimal(secondaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    setPresetAnimatedStop(percent);
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(percent.toFixed(2));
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

  return (
    <main className="app-shell">
      <Box
        data-testid="exchange-layout"
        sx={{
          width: '100%',
          backgroundColor: exchangeTokens.colors.pageBackground,
          px: exchangeTokens.spacing.shellPaddingX,
          pt: exchangeTokens.spacing.shellPaddingTop,
          pb: exchangeTokens.spacing.shellPaddingBottom,
          [wideLayoutQuery]: {
            px: exchangeTokens.spacing.shellPaddingXWide,
          },
        }}
      >
        <Stack
          data-testid="exchange-sections"
          direction="column"
          spacing={0}
          useFlexGap
          sx={{
            gap: exchangeTokens.spacing.sectionGap,
            alignItems: 'stretch',
            [rowLayoutQuery]: {
              flexDirection: 'row',
            },
          }}
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              width: '100%',
            }}
          >
            <AmountField
              label={giveLabel}
              value={primaryInput.displayValue}
              onChange={primaryInput.setDisplayValue}
              onBlur={primaryInput.commitValue}
              disabled={isUpdatingQuote}
              helperText={primaryHelperText}
              statusText={primaryStatusText}
              scale={
                <ProgressScale
                  ariaLabel={`${giveLabel} amount presets`}
                  percent={primaryPercent}
                  onSelectPercent={handlePrimaryPercent}
                  disabled={isUpdatingQuote}
                  animatedStop={presetAnimatedStop}
                  animationToken={presetAnimationToken}
                  previewPercent={previewPercent}
                />
              }
            />
          </Box>

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              width: '100%',
            }}
          >
            <AmountField
              label={receiveLabel}
              value={secondaryInput.displayValue}
              onChange={secondaryInput.setDisplayValue}
              onBlur={secondaryInput.commitValue}
              disabled={isSecondaryDisabled}
              helperText={secondaryHelperText}
              statusText={secondaryStatusText}
              scale={
                <ProgressScale
                  ariaLabel={`${receiveLabel} amount presets`}
                  percent={secondaryPercent}
                  onSelectPercent={handleSecondaryPercent}
                  disabled={isSecondaryDisabled}
                  animatedStop={presetAnimatedStop}
                  animationToken={presetAnimationToken}
                  previewPercent={previewPercent}
                />
              }
            />
          </Box>
        </Stack>

        {apiError && (
          <Stack
            spacing={0.5}
            sx={{ minHeight: 24, mt: exchangeTokens.spacing.statusMarginTop }}
          >
            <Typography
              variant="caption"
              sx={{
                color: exchangeTokens.colors.error,
                fontFamily: exchangeTokens.typography.fontFamily,
                letterSpacing: '0.01em',
              }}
            >
              {userErrorMessage}
            </Typography>
          </Stack>
        )}
      </Box>
    </main>
  );
}

export default App;
