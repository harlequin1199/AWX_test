import { Divider, InputBase, Stack, Typography } from '@mui/material';
import { exchangeTokens } from '../theme/tokens';

type AmountFieldProps = {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  scale: React.ReactNode;
};

export function AmountField({
  label,
  value,
  onChange,
  onBlur,
  disabled = false,
  scale,
}: AmountFieldProps) {
  return (
    <Stack component="section" role="group" aria-label={`${label} exchange amount`}>
      <Stack
        data-testid="amount-field-header"
        direction="row"
        alignItems="flex-start"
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
          sx={{
            flexShrink: 0,
            color: exchangeTokens.colors.accent,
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
          value={value}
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
            color: exchangeTokens.colors.textPrimary,
            fontFamily: exchangeTokens.typography.fontFamily,
            '& .MuiInputBase-input': {
              p: 0,
              width: '100%',
              minWidth: 0,
              fontFamily: exchangeTokens.typography.fontFamily,
              fontSize: exchangeTokens.typography.amount.fontSize,
              lineHeight: exchangeTokens.typography.amount.lineHeight,
              fontWeight: exchangeTokens.typography.amount.fontWeight,
              letterSpacing: 0,
              textAlign: 'left',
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
    </Stack>
  );
}
