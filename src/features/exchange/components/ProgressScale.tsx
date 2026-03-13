import { Button, Stack, Typography } from '@mui/material';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  percent: string;
  onSelectPercent: (percent: number) => void;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
};

export function ProgressScale({
  percent,
  onSelectPercent,
  onIncrement,
  onDecrement,
  disabled = false,
}: ProgressScaleProps) {
  const numericPercent = Number(percent);

  return (
    <Stack spacing={1.25}>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        {percentStops.map((stop) => {
          const isActive = numericPercent >= stop;

          return (
            <Button
              key={stop}
              variant={isActive ? 'contained' : 'outlined'}
              onClick={() => onSelectPercent(stop)}
              disabled={disabled}
              sx={{
                minWidth: { xs: 78, md: 88 },
                px: 2,
                py: 0.45,
                borderRadius: 999,
                borderColor: 'rgba(16, 32, 51, 0.12)',
                color: isActive ? '#fff' : 'text.secondary',
                background: isActive
                  ? 'linear-gradient(180deg, #2f97dc 0%, #2087cf 100%)'
                  : 'rgba(255, 255, 255, 0.7)',
                boxShadow: isActive ? 'none' : 'inset 0 0 0 1px rgba(16, 32, 51, 0.04)',
                fontSize: '0.95rem',
                fontWeight: 700,
                lineHeight: 1.1,
                '&:hover': {
                  borderColor: isActive ? '#2087cf' : 'rgba(16, 32, 51, 0.2)',
                  background: isActive
                    ? 'linear-gradient(180deg, #2890d7 0%, #1d7fc2 100%)'
                    : 'rgba(255, 255, 255, 0.92)',
                  boxShadow: 'none',
                },
              }}
            >
              {stop}%
            </Button>
          );
        })}
      </Stack>

      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
        <Typography variant="caption" color="text.secondary" sx={{ pl: 0.25 }}>
          Exact position: {percent}%
        </Typography>

        <Stack direction="row" spacing={0.75}>
          <Button
            variant="text"
            size="small"
            onClick={onDecrement}
            disabled={disabled}
            sx={{
              minWidth: 0,
              borderRadius: 999,
              px: 1.25,
              color: 'text.secondary',
              fontWeight: 700,
            }}
          >
            -10
          </Button>

          <Button
            variant="text"
            size="small"
            onClick={onIncrement}
            disabled={disabled}
            sx={{
              minWidth: 0,
              borderRadius: 999,
              px: 1.25,
              color: 'text.secondary',
              fontWeight: 700,
            }}
          >
            +10
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
