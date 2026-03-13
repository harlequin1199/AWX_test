import { Button, Stack, Typography } from '@mui/material';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  percent: string;
  onSelectPercent: (percent: number) => void;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function ProgressScale({
  percent,
  onSelectPercent,
  onIncrement,
  onDecrement,
}: ProgressScaleProps) {
  const numericPercent = Number(percent);

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Exact position
        </Typography>
        <Typography variant="caption" fontWeight={700} color="primary.main">
          {percent}%
        </Typography>
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        <Button variant="outlined" onClick={onDecrement}>
          -10
        </Button>

        {percentStops.map((stop) => (
          <Button
            key={stop}
            variant={numericPercent >= stop ? 'contained' : 'outlined'}
            onClick={() => onSelectPercent(stop)}
            sx={{ minWidth: 78, borderRadius: 999 }}
          >
            {stop}%
          </Button>
        ))}

        <Button variant="outlined" onClick={onIncrement}>
          +10
        </Button>
      </Stack>
    </Stack>
  );
}
