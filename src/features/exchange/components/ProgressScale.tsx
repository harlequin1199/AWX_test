import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { exchangeTokens } from '../theme/tokens';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  ariaLabel: string;
  percent: string;
  onSelectPercent: (percent: number) => void;
  disabled?: boolean;
};

export function ProgressScale({
  ariaLabel,
  percent,
  onSelectPercent,
  disabled = false,
}: ProgressScaleProps) {
  const numericPercent = Number(percent);
  const exactPercent = Number.isFinite(numericPercent)
    ? Math.min(100, Math.max(0, numericPercent))
    : 0;

  return (
    <Box
      data-testid="progress-scale-segments"
      sx={{
        position: 'relative',
        width: '100%',
        minWidth: 0,
        border: `1px solid ${exchangeTokens.colors.border}`,
        borderRadius: exchangeTokens.geometry.progressSegmentRadius,
        backgroundColor: exchangeTokens.colors.progressRail,
        overflow: 'hidden',
      }}
    >
      <Box
        aria-hidden="true"
        data-testid="progress-scale-fill"
        style={{ width: `${exactPercent.toFixed(2)}%` }}
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: exchangeTokens.geometry.progressSegmentRadius,
          backgroundColor: exchangeTokens.colors.progressFill,
          transition: 'width 160ms ease',
        }}
      />

      <ToggleButtonGroup
        value={null}
        aria-label={ariaLabel}
        sx={{
          display: 'flex',
          position: 'relative',
          width: '100%',
          minWidth: 0,
          backgroundColor: 'transparent',
          '& .MuiToggleButtonGroup-firstButton': {
            borderTopLeftRadius: exchangeTokens.geometry.progressSegmentRadius,
            borderBottomLeftRadius: exchangeTokens.geometry.progressSegmentRadius,
          },
          '& .MuiToggleButtonGroup-lastButton': {
            borderTopRightRadius: exchangeTokens.geometry.progressSegmentRadius,
            borderBottomRightRadius: exchangeTokens.geometry.progressSegmentRadius,
          },
          '& .MuiToggleButtonGroup-grouped': {
            margin: 0,
            borderRadius: 0,
            border: 0,
            '&:not(:first-of-type)': {
              boxShadow: `inset ${exchangeTokens.geometry.borderWidth} 0 0 ${exchangeTokens.colors.border}`,
            },
          },
        }}
      >
        {percentStops.map((stop) => (
          <ToggleButton
            key={stop}
            value={stop}
            onClick={() => onSelectPercent(stop)}
            disabled={disabled}
            sx={{
              flex: 1,
              minWidth: 0,
              height: exchangeTokens.geometry.progressSegmentHeight,
              px: 0,
              position: 'relative',
              zIndex: 1,
              fontFamily: exchangeTokens.typography.fontFamily,
              fontSize: exchangeTokens.typography.percent.fontSize,
              lineHeight: exchangeTokens.typography.percent.lineHeight,
              fontWeight: exchangeTokens.typography.percent.fontWeight,
              textTransform: 'none',
              color: exchangeTokens.colors.textMuted,
              backgroundColor: 'transparent',
              '&:hover': {
                backgroundColor: 'transparent',
              },
              '&.Mui-selected': {
                color: exchangeTokens.colors.textMuted,
                backgroundColor: 'transparent',
              },
              '&.Mui-selected:hover': {
                backgroundColor: 'transparent',
              },
              '&.Mui-disabled': {
                color: exchangeTokens.colors.textMuted,
                opacity: 0.72,
              },
            }}
          >
            {stop}%
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
