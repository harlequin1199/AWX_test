import { useEffect, useState } from 'react';
import Decimal from 'decimal.js';
import { Box, Stack, Typography } from '@mui/material';
import { AmountField } from './features/exchange/components/AmountField';
import { ProgressScale } from './features/exchange/components/ProgressScale';
import {
  useExchangeQuote,
  type ExchangeRange,
} from './features/exchange/hooks/useExchangeQuote';
import { useEditableAmount } from './features/exchange/hooks/useEditableAmount';
import {
  normalizeAmount,
  parseLooseDecimal,
  toPercentInRange,
} from './features/exchange/lib/normalizeAmount';
import { exchangeTokens } from './features/exchange/theme/tokens';

const primaryRange: ExchangeRange = {
  min: '10000',
  max: '70000000',
  step: '100',
};

const fallbackSecondaryRange: ExchangeRange = {
  min: new Decimal(primaryRange.min).toFixed(2),
  max: new Decimal(primaryRange.max).toFixed(2),
  step: '0.01',
};

type PreviewState = {
  percent: number;
  source: 'primary' | 'secondary';
} | null;

const giveLabel = 'RUB';
const receiveLabel = 'USDT';
const rowLayoutQuery = `@media (min-width:${exchangeTokens.breakpoints.rowMin})`;
const wideLayoutQuery = `@media (min-width:${exchangeTokens.breakpoints.wideMin})`;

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

function valueFromPercent(
  percent: number,
  range: Pick<ExchangeRange, 'min' | 'max'>,
) {
  const min = new Decimal(range.min);
  const max = new Decimal(range.max);
  const normalizedPercent = Math.min(100, Math.max(0, percent));

  return min.plus(max.minus(min).mul(normalizedPercent).div(100));
}

function formatPrimaryPreview(percent: number) {
  return normalizeAmount(valueFromPercent(percent, primaryRange), primaryRange).toString();
}

function formatSecondaryPreview(percent: number, secondaryRange: ExchangeRange) {
  return normalizeAmount(valueFromPercent(percent, secondaryRange), secondaryRange).toFixed(2);
}

function App() {
  const {
    apiError,
    commitPrimaryPercent,
    commitPrimaryValue,
    commitSecondaryPercent,
    commitSecondaryValue,
    hasInitialQuote,
    isUpdatingQuote,
    pendingDirection,
    primaryPercent,
    primaryValue,
    secondaryPercent,
    secondaryRange,
    secondaryValue,
  } = useExchangeQuote({
    primaryRange,
    fallbackSecondaryRange,
  });
  const [presetAnimationToken, setPresetAnimationToken] = useState(0);
  const [presetAnimatedStop, setPresetAnimatedStop] = useState<number | null>(null);
  const [previewPercent, setPreviewPercent] = useState<string | null>(null);
  const [activeDragPreview, setActiveDragPreview] = useState<PreviewState>(null);
  const [settlingPreview, setSettlingPreview] = useState<PreviewState>(null);

  useEffect(() => {
    if (!isUpdatingQuote) {
      setPreviewPercent(null);
      setSettlingPreview(null);
    }
  }, [isUpdatingQuote]);

  useEffect(() => {
    if (apiError) {
      setPreviewPercent(null);
      setSettlingPreview(null);
    }
  }, [apiError]);

  const commitPrimaryInput = (nextValue: string) => {
    const nextPercent = toPercentInRange(nextValue, primaryRange).toFixed(2);
    setPresetAnimatedStop(getAnimatedStop(nextPercent));
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(nextPercent);
    setActiveDragPreview(null);
    setSettlingPreview(null);
    commitPrimaryValue(nextValue);
  };

  const commitSecondaryInput = (nextValue: string) => {
    const nextPercent = toPercentInRange(nextValue, secondaryRange).toFixed(2);
    setPresetAnimatedStop(getAnimatedStop(nextPercent));
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(nextPercent);
    setActiveDragPreview(null);
    setSettlingPreview(null);
    commitSecondaryValue(nextValue);
  };

  const primaryInput = useEditableAmount({
    committedValue: primaryValue,
    parse: parseLooseDecimal,
    normalize: (nextValue) => new Decimal(nextValue).toString(),
    onCommit: commitPrimaryInput,
  });

  const secondaryInput = useEditableAmount({
    committedValue: secondaryValue,
    parse: parseLooseDecimal,
    normalize: (nextValue) => new Decimal(nextValue).toFixed(2),
    onCommit: commitSecondaryInput,
  });

  const approximatePreview = activeDragPreview ?? settlingPreview;
  const previewPrimaryValue = approximatePreview
    ? formatPrimaryPreview(approximatePreview.percent)
    : null;
  const previewSecondaryValue = approximatePreview
    ? formatSecondaryPreview(approximatePreview.percent, secondaryRange)
    : null;
  const primaryDisplayValue = approximatePreview
    ? previewPrimaryValue ?? primaryInput.displayValue
    : primaryInput.displayValue;
  const secondaryDisplayValue = approximatePreview
    ? previewSecondaryValue ?? secondaryInput.displayValue
    : secondaryInput.displayValue;
  const primaryDisplayPrefix = approximatePreview?.source === 'secondary' ? '≈' : undefined;
  const secondaryDisplayPrefix = approximatePreview?.source === 'primary' ? '≈' : undefined;
  const primaryIsApproximate = approximatePreview?.source === 'secondary';
  const secondaryIsApproximate = approximatePreview?.source === 'primary';

  const isSecondaryDisabled = isUpdatingQuote || !hasInitialQuote;
  const isInitialQuotePending = isUpdatingQuote && !hasInitialQuote;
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
    setPresetAnimatedStop(percent);
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(percent.toFixed(2));
    commitPrimaryPercent(percent);
  };

  const handleSecondaryPercent = (percent: number) => {
    setPresetAnimatedStop(percent);
    setPresetAnimationToken((currentToken) => currentToken + 1);
    setPreviewPercent(percent.toFixed(2));
    commitSecondaryPercent(percent);
  };

  const handlePrimaryPreviewPercent = (percent: number) => {
    setActiveDragPreview({
      percent,
      source: 'primary',
    });
  };

  const handleSecondaryPreviewPercent = (percent: number) => {
    setActiveDragPreview({
      percent,
      source: 'secondary',
    });
  };

  const handleDragRelease = () => {
    if (activeDragPreview) {
      setSettlingPreview(activeDragPreview);
      setActiveDragPreview(null);
    }
  };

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
              value={primaryDisplayValue}
              onChange={primaryInput.setDisplayValue}
              onBlur={primaryInput.commitValue}
              disabled={isUpdatingQuote}
              statusText={primaryStatusText}
              displayPrefix={primaryDisplayPrefix}
              isApproximate={primaryIsApproximate}
              scale={
                <ProgressScale
                  ariaLabel={`${giveLabel} amount presets`}
                  percent={primaryPercent}
                  onSelectPercent={handlePrimaryPercent}
                  onPreviewPercent={handlePrimaryPreviewPercent}
                  onDragRelease={handleDragRelease}
                  disabled={isUpdatingQuote}
                  animatedStop={presetAnimatedStop}
                  animationToken={presetAnimationToken}
                  previewPercent={activeDragPreview ? activeDragPreview.percent.toFixed(2) : previewPercent}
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
              value={secondaryDisplayValue}
              onChange={secondaryInput.setDisplayValue}
              onBlur={secondaryInput.commitValue}
              disabled={isSecondaryDisabled}
              statusText={secondaryStatusText}
              displayPrefix={secondaryDisplayPrefix}
              isApproximate={secondaryIsApproximate}
              scale={
                <ProgressScale
                  ariaLabel={`${receiveLabel} amount presets`}
                  percent={secondaryPercent}
                  onSelectPercent={handleSecondaryPercent}
                  onPreviewPercent={handleSecondaryPreviewPercent}
                  onDragRelease={handleDragRelease}
                  disabled={isSecondaryDisabled}
                  animatedStop={presetAnimatedStop}
                  animationToken={presetAnimationToken}
                  previewPercent={activeDragPreview ? activeDragPreview.percent.toFixed(2) : previewPercent}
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
