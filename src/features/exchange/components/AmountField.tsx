import { Box, InputBase, Stack, Typography } from '@mui/material';

type AmountFieldProps = {
  label: string;
  value: string;
  min: string;
  max: string;
  step: string;
  onChange: (nextValue: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  scale: React.ReactNode;
};

export function AmountField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  onBlur,
  disabled = false,
  scale,
}: AmountFieldProps) {
  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          pb: 1.5,
        }}
      >
        <Stack direction="row" alignItems="baseline" spacing={1.5}>
          <Typography
            component="label"
            variant="h2"
            sx={{
              color: 'primary.main',
              fontSize: { xs: '2rem', md: '2.5rem' },
              lineHeight: 1,
              fontWeight: 700,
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
              fontSize: { xs: '2.5rem', md: '3.5rem' },
              lineHeight: 1,
              fontWeight: 600,
            }}
          />
        </Stack>
      </Box>

      {scale}

      <Typography variant="caption" color="text.secondary">
        Min {min} • Max {max} • Step {step}
      </Typography>
    </Stack>
  );
}
