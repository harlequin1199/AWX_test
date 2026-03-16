import { useId } from 'react';
import { Divider, InputBase, Stack, Typography } from '@mui/material';
import { exchangeTokens } from '../theme/tokens';

type AmountFieldProps = {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  scale: React.ReactNode;
  helperText?: React.ReactNode;
  statusText?: React.ReactNode;
  displayPrefix?: string;
  isApproximate?: boolean;
};

export function AmountField({
  label,
  value,
  onChange,
  onBlur,
  disabled = false,
  scale,
  helperText,
  statusText,
  displayPrefix,
  isApproximate = false,
}: AmountFieldProps) {
  const inputId = useId();
  const hasMetaText = Boolean(statusText || helperText);
  const inputValue = displayPrefix ? `${displayPrefix}${value}` : value;

  return (
    <Stack component="section" role="group" aria-label={`${label} exchange amount`}>
      <Stack
        data-testid="amount-field-header"
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          minWidth: 0,
          justifyContent: 'space-between',
          opacity: disabled ? exchangeTokens.states.disabledOpacity : 1,
          transition: 'opacity 160ms ease',
        }}
        >
        <Typography
          component="label"
          htmlFor={inputId}
          sx={{
            flexShrink: 0,
            color: disabled ? exchangeTokens.colors.textDisabled : exchangeTokens.colors.accent,
            fontFamily: exchangeTokens.typography.fontFamily,
            fontSize: exchangeTokens.typography.label.fontSize,
            lineHeight: exchangeTokens.typography.label.lineHeight,
            fontWeight: exchangeTokens.typography.label.fontWeight,
            letterSpacing: 0,
            mt: '2px',
          }}
        >
          {label}
        </Typography>

        <InputBase
          id={inputId}
          value={inputValue}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          inputProps={{
            inputMode: 'decimal',
            'aria-label': `${label} amount`,
          }}
          sx={{
            flex: 1,
            minWidth: 0,
            color: disabled ? exchangeTokens.colors.textDisabled : exchangeTokens.colors.textPrimary,
            fontFamily: exchangeTokens.typography.fontFamily,
            '& .MuiInputBase-input': {
              p: 0,
              width: '100%',
              minWidth: 0,
              opacity: isApproximate ? exchangeTokens.states.approximatePreviewOpacity : 1,
              transition: 'opacity 160ms ease',
              color: disabled
                ? exchangeTokens.colors.textDisabled
                : exchangeTokens.colors.textPrimary,
              fontFamily: exchangeTokens.typography.fontFamily,
              fontSize: exchangeTokens.typography.amount.fontSize,
              lineHeight: exchangeTokens.typography.amount.lineHeight,
              fontWeight: exchangeTokens.typography.amount.fontWeight,
              letterSpacing: 0,
              textAlign: 'left',
              WebkitTextFillColor: disabled
                ? exchangeTokens.colors.textDisabled
                : exchangeTokens.colors.textPrimary,
            },
          }}
        />
      </Stack>

      <Divider
        data-testid="amount-field-divider"
        sx={{
          mt: exchangeTokens.spacing.fieldDividerTop,
          mb: exchangeTokens.spacing.fieldDividerBottom,
          borderColor: exchangeTokens.colors.divider,
        }}
      />

      {scale}

      {hasMetaText ? (
        <Stack spacing={0}>
          {statusText ? (
            <Typography
              variant="caption"
              sx={{
                mt: exchangeTokens.spacing.helperTextTop,
                color: exchangeTokens.colors.statusText,
                fontFamily: exchangeTokens.typography.fontFamily,
                letterSpacing: '0.01em',
              }}
            >
              {statusText}
            </Typography>
          ) : null}

          {helperText ? (
            <Typography
              variant="caption"
              sx={{
                mt: statusText
                  ? exchangeTokens.spacing.statusTextTop
                  : exchangeTokens.spacing.helperTextTop,
                color: exchangeTokens.colors.helperText,
                fontFamily: exchangeTokens.typography.fontFamily,
                letterSpacing: '0.01em',
              }}
            >
              {helperText}
            </Typography>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}
