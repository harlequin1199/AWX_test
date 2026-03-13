import { ToggleButton, ToggleButtonGroup } from '@mui/material';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  percent: string;
  onSelectPercent: (percent: number) => void;
  disabled?: boolean;
};

export function ProgressScale({
  percent,
  onSelectPercent,
  disabled = false,
}: ProgressScaleProps) {
  const numericPercent = Number(percent);

  return (
    <ToggleButtonGroup
      exclusive
      value={numericPercent >= 100 ? 100 : numericPercent >= 75 ? 75 : numericPercent >= 50 ? 50 : 25}
      sx={{
        display: 'flex',
        gap: '8px',
        mt: '6px',
        minWidth: 0,
        '& .MuiToggleButtonGroup-grouped': {
          margin: 0,
          borderRadius: '16px',
          border: '1px solid #D9D9D9',
          '&:not(:first-of-type)': {
            borderLeft: '1px solid #D9D9D9',
          },
        },
      }}
    >
      {percentStops.map((stop) => {
        const isSelected = stop !== 100;

        return (
          <ToggleButton
            key={stop}
            value={stop}
            selected={isSelected}
            onChange={() => onSelectPercent(stop)}
            disabled={disabled}
            sx={{
              minWidth: '60px',
              height: '32px',
              px: '16px',
              borderRadius: '16px',
              fontFamily: 'Inter, Roboto, system-ui, sans-serif',
              fontSize: '14px',
              lineHeight: '14px',
              fontWeight: 600,
              textTransform: 'none',
              color: isSelected ? '#FFFFFF' : '#9E9E9E',
              backgroundColor: isSelected ? '#2C88BF' : 'transparent',
              border: isSelected ? '1px solid #2C88BF' : '1px solid #D9D9D9',
              '&:hover': {
                backgroundColor: isSelected ? '#2474A3' : 'transparent',
                border: isSelected ? '1px solid #2474A3' : '1px solid #D9D9D9',
              },
              '&.Mui-selected': {
                color: '#FFFFFF',
                backgroundColor: '#2C88BF',
                border: '1px solid #2C88BF',
              },
              '&.Mui-selected:hover': {
                backgroundColor: '#2474A3',
                border: '1px solid #2474A3',
              },
              '&.Mui-disabled': {
                color: isSelected ? '#FFFFFF' : '#9E9E9E',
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
