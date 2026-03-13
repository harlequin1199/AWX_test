import { Divider, InputBase, Stack, Typography } from '@mui/material';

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
    <Stack>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{
          minHeight: 40,
          height: 40,
          minWidth: 0,
          opacity: disabled ? 0.82 : 1,
          transition: 'opacity 160ms ease',
        }}
      >
        <Typography
          component="label"
          sx={{
            flexShrink: 0,
            color: '#2C88BF',
            fontFamily: 'Inter, Roboto, system-ui, sans-serif',
            fontSize: '28px',
            lineHeight: '32px',
            fontWeight: 600,
            letterSpacing: 0,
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
            color: '#1A1A1A',
            fontFamily: 'Inter, Roboto, system-ui, sans-serif',
            '& .MuiInputBase-input': {
              p: 0,
              width: '100%',
              minWidth: 0,
              fontFamily: 'Inter, Roboto, system-ui, sans-serif',
              fontSize: '34px',
              lineHeight: '40px',
              fontWeight: 500,
              letterSpacing: 0,
              textAlign: 'left',
            },
          }}
        />
      </Stack>

      <Divider
        sx={{
          mt: '12px',
          mb: '14px',
          borderColor: '#D9D9D9',
        }}
      />

      {scale}
    </Stack>
  );
}
