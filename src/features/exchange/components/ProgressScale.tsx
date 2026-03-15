import { useState } from 'react';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { exchangeTokens } from '../theme/tokens';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  ariaLabel: string;
  percent: string;
  onSelectPercent: (percent: number) => void;
  disabled?: boolean;
  animatedStop?: number | null;
  animationToken?: number;
  previewPercent?: string | null;
};

export function ProgressScale({
  ariaLabel,
  percent,
  onSelectPercent,
  disabled = false,
  animatedStop,
  animationToken,
  previewPercent,
}: ProgressScaleProps) {
  const [localAnimatedStop, setLocalAnimatedStop] = useState<number | null>(null);
  const [localAnimationToken, setLocalAnimationToken] = useState(0);
  const effectiveAnimatedStop = animatedStop ?? localAnimatedStop;
  const effectiveAnimationToken = animationToken ?? localAnimationToken;
  const numericPercent = Number(previewPercent ?? percent);
  const exactPercent = Number.isFinite(numericPercent)
    ? Math.min(100, Math.max(0, numericPercent))
    : 0;

  return (
    <Box
      data-testid="progress-scale-segments"
      sx={{
        width: '100%',
        minWidth: 0,
      }}
    >
      <ToggleButtonGroup
        value={null}
        aria-label={ariaLabel}
        sx={{
          display: 'flex',
          gap: exchangeTokens.spacing.controlGap,
          width: '100%',
          minWidth: 0,
          '& .MuiToggleButtonGroup-grouped': {
            margin: 0,
            borderRadius: exchangeTokens.geometry.percentButtonRadius,
            border: `1px solid ${exchangeTokens.colors.border}`,
          },
          '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
            borderLeft: `1px solid ${exchangeTokens.colors.border}`,
          },
        }}
      >
        {percentStops.map((stop, index) => {
          const segmentStart = index * 25;
          const segmentFill = Math.max(
            0,
            Math.min(100, ((exactPercent - segmentStart) / 25) * 100),
          );
          const isFilled = segmentFill > 0;
          const shouldAnimate = effectiveAnimationToken > 0 && effectiveAnimatedStop === stop;

          return (
            <ToggleButton
              key={stop}
              value={stop}
              aria-label={`${stop}%`}
              onClick={() => {
                if (animationToken === undefined) {
                  setLocalAnimatedStop(stop);
                  setLocalAnimationToken((currentToken) => currentToken + 1);
                }
                onSelectPercent(stop);
              }}
              disabled={disabled}
              sx={{
                flex: 1,
                minWidth: 0,
                height: exchangeTokens.geometry.percentButtonHeight,
                px: 0,
                position: 'relative',
                borderRadius: exchangeTokens.geometry.percentButtonRadius,
                fontFamily: exchangeTokens.typography.fontFamily,
                fontSize: exchangeTokens.typography.percent.fontSize,
                lineHeight: exchangeTokens.typography.percent.lineHeight,
                fontWeight: exchangeTokens.typography.percent.fontWeight,
                textTransform: 'none',
                color: exchangeTokens.colors.textSecondary,
                backgroundColor: disabled
                  ? exchangeTokens.colors.presetDisabledSurface
                  : exchangeTokens.colors.presetInactiveSurface,
                border: `1px solid ${
                  isFilled
                    ? exchangeTokens.colors.presetActiveBorder
                    : disabled
                      ? exchangeTokens.colors.presetDisabledBorder
                      : exchangeTokens.colors.presetInactiveBorder
                }`,
                overflow: 'hidden',
                '&:hover': {
                  backgroundColor: disabled
                    ? exchangeTokens.colors.presetDisabledSurface
                    : exchangeTokens.colors.presetInactiveSurface,
                  border: `1px solid ${
                    isFilled
                      ? exchangeTokens.colors.presetActiveBorder
                      : disabled
                        ? exchangeTokens.colors.presetDisabledBorder
                        : exchangeTokens.colors.presetInactiveBorder
                  }`,
                },
                '&.Mui-selected': {
                  color: exchangeTokens.colors.textSecondary,
                  backgroundColor: disabled
                    ? exchangeTokens.colors.presetDisabledSurface
                    : exchangeTokens.colors.presetInactiveSurface,
                  border: `1px solid ${
                    isFilled
                      ? exchangeTokens.colors.presetActiveBorder
                      : disabled
                        ? exchangeTokens.colors.presetDisabledBorder
                        : exchangeTokens.colors.presetInactiveBorder
                  }`,
                },
                '&.Mui-selected:hover': {
                  backgroundColor: disabled
                    ? exchangeTokens.colors.presetDisabledSurface
                    : exchangeTokens.colors.presetInactiveSurface,
                  border: `1px solid ${
                    isFilled
                      ? exchangeTokens.colors.presetActiveBorder
                      : disabled
                        ? exchangeTokens.colors.presetDisabledBorder
                        : exchangeTokens.colors.presetInactiveBorder
                  }`,
                },
                '&.Mui-disabled': {
                  color: exchangeTokens.colors.textDisabled,
                  opacity: 1,
                },
              }}
            >
              <Box
                aria-hidden="true"
                data-testid={`progress-scale-fill-${stop}`}
                style={{
                  width: `${segmentFill.toFixed(2)}%`,
                  transition: shouldAnimate ? 'width 160ms ease' : 'none',
                }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: exchangeTokens.colors.presetActiveFill,
                }}
              />
              <Box
                component="span"
                aria-hidden="true"
                data-testid={`progress-scale-label-base-${stop}`}
                style={{ clipPath: `inset(0 0 0 ${segmentFill.toFixed(2)}%)` }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                  color: disabled
                    ? exchangeTokens.colors.textDisabled
                    : exchangeTokens.colors.textSecondary,
                  pointerEvents: 'none',
                }}
              >
                {stop}%
              </Box>
              <Box
                component="span"
                aria-hidden="true"
                data-testid={`progress-scale-label-fill-${stop}`}
                style={{ clipPath: `inset(0 ${(100 - segmentFill).toFixed(2)}% 0 0)` }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                  color: exchangeTokens.colors.textOnAccent,
                  pointerEvents: 'none',
                }}
              >
                {stop}%
              </Box>
            </ToggleButton>
          );
        })}
      </ToggleButtonGroup>
    </Box>
  );
}
