import { useState } from 'react';
import Decimal from 'decimal.js';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import {
  buildCalcPayload,
  calculatePairAmount,
  type CalcDirection,
  type CalcRequest,
} from './api/client';
import { AmountField } from './features/exchange/components/AmountField';
import { ProgressScale } from './features/exchange/components/ProgressScale';
import { useEditableAmount } from './features/exchange/hooks/useEditableAmount';
import {
  convertFromPrimary,
  convertFromSecondary,
} from './features/exchange/lib/converter';
import {
  normalizeAmount,
  parseLooseDecimal,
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

function formatPrimaryValue(nextValue: Decimal.Value) {
  return normalizeAmount(nextValue, primaryRange).toString();
}

function formatSecondaryValue(nextValue: Decimal.Value) {
  return normalizeAmount(nextValue, secondaryRange).toFixed(2);
}

function formatDebugJson(value: unknown) {
  return JSON.stringify(value, null, 2);
}

function App() {
  const [primaryValue, setPrimaryValue] = useState(primaryRange.min);
  const [secondaryValue, setSecondaryValue] = useState(
    convertFromPrimary(primaryRange.min).toFixed(2),
  );
  const [apiRequest, setApiRequest] = useState<CalcRequest | null>(null);
  const [apiResponse, setApiResponse] = useState<unknown>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiDirection, setApiDirection] = useState<CalcDirection | null>(null);
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [isApiCoolingDown, setIsApiCoolingDown] = useState(false);

  const primaryPercent = toPercentInRange(primaryValue, primaryRange).toFixed(2);
  const secondaryPercent = toPercentInRange(
    secondaryValue,
    secondaryRange,
  ).toFixed(2);

  const commitPrimaryValue = (nextValue: string) => {
    const normalizedPrimary = formatPrimaryValue(nextValue);
    setPrimaryValue(normalizedPrimary);
    setSecondaryValue(convertFromPrimary(normalizedPrimary).toFixed(2));
  };

  const commitSecondaryValue = (nextValue: string) => {
    const normalizedSecondary = formatSecondaryValue(nextValue);
    setSecondaryValue(normalizedSecondary);
    setPrimaryValue(
      normalizeAmount(convertFromSecondary(normalizedSecondary), primaryRange).toString(),
    );
  };

  const primaryInput = useEditableAmount({
    committedValue: primaryValue,
    parse: parseLooseDecimal,
    normalize: formatPrimaryValue,
    onCommit: commitPrimaryValue,
  });

  const secondaryInput = useEditableAmount({
    committedValue: secondaryValue,
    parse: parseLooseDecimal,
    normalize: formatSecondaryValue,
    onCommit: commitSecondaryValue,
  });

  const handlePrimaryPercent = (percent: number) => {
    const min = new Decimal(primaryRange.min);
    const max = new Decimal(primaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    commitPrimaryValue(nextValue.toString());
  };

  const handleSecondaryPercent = (percent: number) => {
    const min = new Decimal(secondaryRange.min);
    const max = new Decimal(secondaryRange.max);
    const nextValue = min.plus(max.minus(min).mul(percent).div(100));
    commitSecondaryValue(nextValue.toString());
  };

  const handleManualApiCheck = async (direction: CalcDirection) => {
    const request = buildCalcPayload(direction, primaryValue, secondaryValue);

    setApiDirection(direction);
    setApiRequest(request);
    setApiResponse(null);
    setApiError(null);
    setIsApiLoading(true);

    try {
      const response = await calculatePairAmount({
        inAmount: request.inAmount,
        outAmount: request.outAmount,
      });

      setApiResponse(response);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown API request error';
      setApiError(message);
    } finally {
      setIsApiLoading(false);
      setIsApiCoolingDown(true);
      window.setTimeout(() => {
        setIsApiCoolingDown(false);
      }, 1000);
    }
  };

  const isApiDisabled = isApiLoading || isApiCoolingDown;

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
              Основной пересчет пока локальный по правилу x10 и /10, а API ниже
              вызывается только вручную для безопасной проверки.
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
                value={primaryInput.displayValue}
                min={primaryRange.min}
                max={primaryRange.max}
                step={primaryRange.step}
                onChange={primaryInput.setDisplayValue}
                onBlur={primaryInput.commitValue}
                scale={
                  <ProgressScale
                    percent={primaryPercent}
                    onSelectPercent={handlePrimaryPercent}
                    onIncrement={() =>
                      commitPrimaryValue(
                        new Decimal(primaryValue).plus(primaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      commitPrimaryValue(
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
                value={secondaryInput.displayValue}
                min={secondaryRange.min}
                max={secondaryRange.max}
                step={secondaryRange.step}
                onChange={secondaryInput.setDisplayValue}
                onBlur={secondaryInput.commitValue}
                scale={
                  <ProgressScale
                    percent={secondaryPercent}
                    onSelectPercent={handleSecondaryPercent}
                    onIncrement={() =>
                      commitSecondaryValue(
                        new Decimal(secondaryValue).plus(secondaryRange.step).toString(),
                      )
                    }
                    onDecrement={() =>
                      commitSecondaryValue(
                        new Decimal(secondaryValue).minus(secondaryRange.step).toString(),
                      )
                    }
                  />
                }
              />
            </Box>
          </Stack>

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 4,
              backgroundColor: 'rgba(247, 250, 255, 0.8)',
            }}
          >
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Ручная проверка API
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Тесты не вызывают сеть автоматически. Запрос уходит только по нажатию
                  кнопки, а повторный запуск кратко блокируется из-за лимита API.
                </Typography>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  variant="contained"
                  onClick={() => handleManualApiCheck('forward')}
                  disabled={isApiDisabled}
                >
                  Проверить слева направо
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => handleManualApiCheck('reverse')}
                  disabled={isApiDisabled}
                >
                  Проверить справа налево
                </Button>
              </Stack>

              {apiDirection && (
                <Typography variant="body2" color="text.secondary">
                  Режим: {apiDirection === 'forward' ? 'слева направо' : 'справа налево'}
                </Typography>
              )}

              {apiError && <Alert severity="error">{apiError}</Alert>}

              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} useFlexGap>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Request
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 2,
                      overflowX: 'auto',
                      borderRadius: 3,
                      bgcolor: '#0f172a',
                      color: '#dbeafe',
                      fontSize: '0.875rem',
                    }}
                  >
                    {apiRequest ? formatDebugJson(apiRequest) : 'Нажмите кнопку для отправки запроса'}
                  </Box>
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Response
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 2,
                      overflowX: 'auto',
                      borderRadius: 3,
                      bgcolor: '#111827',
                      color: '#d1fae5',
                      fontSize: '0.875rem',
                    }}
                  >
                    {isApiLoading
                      ? 'Loading...'
                      : apiResponse
                        ? formatDebugJson(apiResponse)
                        : 'Ответ пока не получен'}
                  </Box>
                </Box>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Paper>
    </main>
  );
}

export default App;
