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
        alignItems="flex-start"
        spacing={1}
        sx={{
          minHeight: 49,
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
            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
            fontSize: '41px',
            lineHeight: '1',
            fontWeight: 700,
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
            color: '#1A1A1A',
            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
            '& .MuiInputBase-input': {
              p: 0,
              width: '100%',
              minWidth: 0,
              fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
              fontSize: '59px',
              lineHeight: '0.9',
              fontWeight: 500,
              letterSpacing: 0,
              textAlign: 'left',
              transform: 'translateY(-4px)',
            },
          }}
        />
      </Stack>

      <Divider
        sx={{
          mt: '17px',
          mb: '10px',
          borderColor: '#D9D9D9',
        }}
      />

      {scale}
    </Stack>
  );
}
