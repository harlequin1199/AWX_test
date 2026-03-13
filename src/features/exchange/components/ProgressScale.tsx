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
        gap: '9px',
        minWidth: 0,
        '& .MuiToggleButtonGroup-grouped': {
          margin: 0,
          borderRadius: '13px',
          border: '1px solid #D0D0D0',
          '&:not(:first-of-type)': {
            borderLeft: '1px solid #D0D0D0',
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
              minWidth: stop === 100 ? '71px' : '76px',
              height: '27px',
              px: 0,
              borderRadius: '13px',
              fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
              fontSize: '13px',
              lineHeight: '13px',
              fontWeight: 600,
              textTransform: 'none',
              color: isSelected ? '#FFFFFF' : '#9E9E9E',
              backgroundColor: isSelected ? '#2C88BF' : 'transparent',
              border: isSelected ? '1px solid #2C88BF' : '1px solid #D0D0D0',
              '&:hover': {
                backgroundColor: isSelected ? '#2474A3' : 'transparent',
                border: isSelected ? '1px solid #2474A3' : '1px solid #D0D0D0',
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
