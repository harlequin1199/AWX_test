import { Box, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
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
    <Stack spacing={1} sx={{ minWidth: 0 }}>
      <Box
        aria-hidden="true"
        data-testid="progress-scale-rail"
        sx={{
          position: 'relative',
          width: '100%',
          height: exchangeTokens.geometry.progressRailHeight,
          borderRadius: exchangeTokens.geometry.progressRailRadius,
          backgroundColor: exchangeTokens.colors.progressRail,
          overflow: 'hidden',
        }}
      >
        <Box
          aria-hidden="true"
          data-testid="progress-scale-fill"
          style={{ width: `${exactPercent.toFixed(2)}%` }}
          sx={{
            height: '100%',
            borderRadius: exchangeTokens.geometry.progressRailRadius,
            backgroundColor: exchangeTokens.colors.progressFill,
            transition: 'width 160ms ease',
          }}
        />
      </Box>

      <ToggleButtonGroup
        value={null}
        aria-label={ariaLabel}
        sx={{
          display: 'flex',
          gap: exchangeTokens.spacing.controlGap,
          minWidth: 0,
          '& .MuiToggleButtonGroup-grouped': {
            margin: 0,
            borderRadius: exchangeTokens.geometry.percentButtonRadius,
            border: `1px solid ${exchangeTokens.colors.border}`,
            '&:not(:first-of-type)': {
              borderLeft: `1px solid ${exchangeTokens.colors.border}`,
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
              minWidth: exchangeTokens.geometry.percentButtonWidth,
              height: exchangeTokens.geometry.percentButtonHeight,
              px: 0,
              borderRadius: exchangeTokens.geometry.percentButtonRadius,
              fontFamily: exchangeTokens.typography.fontFamily,
              fontSize: exchangeTokens.typography.percent.fontSize,
              lineHeight: exchangeTokens.typography.percent.lineHeight,
              fontWeight: exchangeTokens.typography.percent.fontWeight,
              textTransform: 'none',
              color: exchangeTokens.colors.textMuted,
              backgroundColor: exchangeTokens.colors.surface,
              border: `1px solid ${exchangeTokens.colors.border}`,
              '&:hover': {
                backgroundColor: exchangeTokens.colors.surface,
                border: `1px solid ${exchangeTokens.colors.border}`,
              },
              '&.Mui-selected': {
                color: exchangeTokens.colors.textMuted,
                backgroundColor: exchangeTokens.colors.surface,
                border: `1px solid ${exchangeTokens.colors.border}`,
              },
              '&.Mui-selected:hover': {
                backgroundColor: exchangeTokens.colors.surface,
                border: `1px solid ${exchangeTokens.colors.border}`,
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
    </Stack>
  );
}
