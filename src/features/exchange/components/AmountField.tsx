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
    <Stack spacing={1.75}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderColor: 'rgba(16, 32, 51, 0.12)',
          pb: { xs: 1.5, md: 2 },
          opacity: disabled ? 0.72 : 1,
          transition: 'opacity 160ms ease',
        }}
      >
        <Stack
          direction="row"
          alignItems="baseline"
          spacing={{ xs: 1, md: 1.5 }}
          sx={{ minWidth: 0 }}
        >
          <Typography
            component="label"
            sx={{
              flexShrink: 0,
              color: '#2389d1',
              fontSize: { xs: '2rem', md: '2.6rem' },
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: '-0.04em',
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
              color: 'text.primary',
              '& .MuiInputBase-input': {
                p: 0,
                fontSize: { xs: '3.1rem', md: '4.25rem' },
                lineHeight: 1,
                fontWeight: 600,
                letterSpacing: '-0.05em',
              },
            }}
          />
        </Stack>
      </Box>

      {scale}

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ px: 0.25, fontSize: '0.76rem', letterSpacing: '0.01em' }}
      >
        Min {min} {'\u2022'} Max {max} {'\u2022'} Step {step}
      </Typography>
    </Stack>
  );
}
