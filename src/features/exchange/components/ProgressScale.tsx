import { ToggleButton, ToggleButtonGroup } from '@mui/material';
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
  const selectedValue =
    numericPercent >= 100 ? 100 : numericPercent >= 75 ? 75 : numericPercent >= 50 ? 50 : 25;

  return (
    <ToggleButtonGroup
      exclusive
      value={selectedValue}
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
      {percentStops.map((stop) => {
        const isSelected = stop === selectedValue;

        return (
          <ToggleButton
            key={stop}
            value={stop}
            selected={isSelected}
            onChange={() => onSelectPercent(stop)}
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
              color: isSelected ? exchangeTokens.colors.surface : exchangeTokens.colors.textMuted,
              backgroundColor: isSelected ? exchangeTokens.colors.accent : exchangeTokens.colors.surface,
              border: isSelected
                ? `1px solid ${exchangeTokens.colors.accent}`
                : `1px solid ${exchangeTokens.colors.border}`,
              '&:hover': {
                backgroundColor: isSelected
                  ? exchangeTokens.colors.accentHover
                  : exchangeTokens.colors.surface,
                border: isSelected
                  ? `1px solid ${exchangeTokens.colors.accentHover}`
                  : `1px solid ${exchangeTokens.colors.border}`,
              },
              '&.Mui-selected': {
                color: exchangeTokens.colors.surface,
                backgroundColor: exchangeTokens.colors.accent,
                border: `1px solid ${exchangeTokens.colors.accent}`,
              },
              '&.Mui-selected:hover': {
                backgroundColor: exchangeTokens.colors.accentHover,
                border: `1px solid ${exchangeTokens.colors.accentHover}`,
              },
              '&.Mui-disabled': {
                color: isSelected ? exchangeTokens.colors.surface : exchangeTokens.colors.textMuted,
                opacity: 0.72,
              },
            }}
          >
            {stop}%
          </ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
}
