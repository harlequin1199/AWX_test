import { useState } from 'react';
import Decimal from 'decimal.js';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { AmountField } from './features/exchange/components/AmountField';
import { ProgressScale } from './features/exchange/components/ProgressScale';
import {
  convertFromPrimary,
  convertFromSecondary,
} from './features/exchange/lib/converter';
import {
  normalizeAmount,
  toPercentInRange,
} from './features/exchange/lib/normalizeAmount';

const primaryRange = {
  min: '10000',
  max: '70000000',
  step: '100',
};

const secondaryRange = {
  min: convertFromPrimary(primaryRange.min).toFixed(2),
  max: convertFromPrimary(primaryRange.max).toFixed(2),
  step: '0.01',
};

function applyPrimaryValue(nextValue: string) {
  return normalizeAmount(nextValue, primaryRange).toString();
}

function applySecondaryValue(nextValue: string) {
  return normalizeAmount(nextValue, secondaryRange).toFixed(2);
}

function App() {
  const [primaryValue, setPrimaryValue] = useState(primaryRange.min);
  const [secondaryValue, setSecondaryValue] = useState(
    convertFromPrimary(primaryRange.min).toFixed(2),
  );

  const primaryPercent = toPercentInRange(primaryValue, primaryRange).toFixed(2);
  const secondaryPercent = toPercentInRange(
    secondaryValue,
    secondaryRange,
  ).toFixed(2);

  const handlePrimaryChange = (nextValue: string) => {
    const normalizedPrimary = applyPrimaryValue(nextValue);
    setPrimaryValue(normalizedPrimary);
    setSecondaryValue(convertFromPrimary(normalizedPrimary).toFixed(2));
  };

  const handleSecondaryChange = (nextValue: string) => {
    const normalizedSecondary = applySecondaryValue(nextValue);
    setSecondaryValue(normalizedSecondary);
    setPrimaryValue(
      normalizeAmount(convertFromSecondary(normalizedSecondary), primaryRange).toString(),
    );
  };

  const handlePrimaryPercent = (percent: number) => {
    const min = new Decimal(primaryRange.min);
    const max = new Decimal(primaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    handlePrimaryChange(nextValue.toString());
  };

  const handleSecondaryPercent = (percent: number) => {
    const min = new Decimal(secondaryRange.min);
    const max = new Decimal(secondaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    handleSecondaryChange(nextValue.toString());
  };

  return (
    <main className="app-shell">
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 1400,
          p: { xs: 2, md: 4, xl: 6 },
          borderRadius: 6,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          boxShadow: '0 20px 60px rgba(28, 49, 84, 0.12)',
        }}
      >
        <Stack spacing={4}>
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.12em' }}
            >
              Exchange form preview
            </Typography>
            <Typography variant="h3" sx={{ mt: 1, fontWeight: 700 }}>
              Минимальная версия формы расчета
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5 }}>
              Пока без API: пересчет работает локально по правилу x10 и /10.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={3}
            useFlexGap
            sx={{ alignItems: 'stretch' }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <AmountField
                label="Отдаю"
                value={primaryValue}
                min={primaryRange.min}
                max={primaryRange.max}
                step={primaryRange.step}
                onChange={handlePrimaryChange}
                scale={
                  <ProgressScale
                    percent={primaryPercent}
                    onSelectPercent={handlePrimaryPercent}
                    onIncrement={() =>
                      handlePrimaryChange(
                        new Decimal(primaryValue).plus(primaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      handlePrimaryChange(
                        new Decimal(primaryValue).minus(primaryRange.step).toString(),
                      )
                    }
                  />
                }
              />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <AmountField
                label="Получаю"
                value={secondaryValue}
                min={secondaryRange.min}
                max={secondaryRange.max}
                step={secondaryRange.step}
                onChange={handleSecondaryChange}
                scale={
                  <ProgressScale
                    percent={secondaryPercent}
                    onSelectPercent={handleSecondaryPercent}
                    onIncrement={() =>
                      handleSecondaryChange(
                        new Decimal(secondaryValue).plus(secondaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      handleSecondaryChange(
                        new Decimal(secondaryValue).minus(secondaryRange.step).toString(),
                      )
                    }
                  />
                }
              />
            </Box>
          </Stack>
        </Stack>
      </Paper>
    </main>
  );
}

export default App;
