import Decimal from 'decimal.js';

type RangeConfig = {
  min: Decimal.Value;
  max: Decimal.Value;
};

type NormalizeConfig = RangeConfig & {
  step: Decimal.Value;
};

function toDecimal(value: Decimal.Value, fallback?: Decimal): Decimal {
  if (value instanceof Decimal) {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (trimmed.length === 0) {
      return fallback ?? new Decimal(0);
    }

    return new Decimal(trimmed);
  }

  if (value === null || value === undefined) {
    return fallback ?? new Decimal(0);
  }

  return new Decimal(value);
}

export function normalizeAmount(
  value: Decimal.Value,
  { min, max, step }: NormalizeConfig,
): Decimal {
  const minValue = toDecimal(min);
  const maxValue = toDecimal(max);
  const stepValue = toDecimal(step);
  const parsedValue = toDecimal(value, minValue);
  const clampedValue = Decimal.min(Decimal.max(parsedValue, minValue), maxValue);
  const offset = clampedValue.minus(minValue);
  const steps = offset.div(stepValue).toNearest(1, Decimal.ROUND_HALF_UP);
  const normalizedValue = minValue.plus(steps.mul(stepValue));

  return Decimal.min(Decimal.max(normalizedValue, minValue), maxValue);
}

export function toPercentInRange(
  value: Decimal.Value,
  { min, max }: RangeConfig,
): Decimal {
  const minValue = toDecimal(min);
  const maxValue = toDecimal(max);
  const currentValue = Decimal.min(
    Decimal.max(toDecimal(value, minValue), minValue),
    maxValue,
  );

  if (minValue.equals(maxValue)) {
    return new Decimal(100);
  }

  return currentValue.minus(minValue).div(maxValue.minus(minValue)).mul(100);
}
