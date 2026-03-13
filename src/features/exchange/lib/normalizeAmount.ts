import Decimal from 'decimal.js';

type RangeConfig = {
  min: Decimal.Value;
  max: Decimal.Value;
};

type NormalizeConfig = RangeConfig & {
  step: Decimal.Value;
};

function normalizeLooseNumericString(value: string): string | null {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return null;
  }

  const compact = trimmed.replace(/[\s`']/g, '');

  if (/[^0-9.,+-]/.test(compact)) {
    return null;
  }

  const lastSeparatorIndex = Math.max(compact.lastIndexOf('.'), compact.lastIndexOf(','));
  const integerPartRaw =
    lastSeparatorIndex >= 0 ? compact.slice(0, lastSeparatorIndex) : compact;
  const fractionalPartRaw =
    lastSeparatorIndex >= 0 ? compact.slice(lastSeparatorIndex + 1) : '';
  const sign = integerPartRaw.startsWith('-')
    ? '-'
    : integerPartRaw.startsWith('+')
      ? '+'
      : '';
  const integerBody = sign ? integerPartRaw.slice(1) : integerPartRaw;

  if (/[+-]/.test(integerBody) || /[+-]/.test(fractionalPartRaw)) {
    return null;
  }

  const normalizedInteger = integerBody.replace(/[.,]/g, '');
  const normalizedFraction = fractionalPartRaw.replace(/[.,]/g, '');

  if (!/^\d*$/.test(normalizedInteger) || !/^\d*$/.test(normalizedFraction)) {
    return null;
  }

  if (!/\d/.test(`${normalizedInteger}${normalizedFraction}`)) {
    return null;
  }

  const integerDigits = normalizedInteger || '0';

  if (normalizedFraction.length === 0) {
    return `${sign}${integerDigits}`;
  }

  return `${sign}${integerDigits}.${normalizedFraction}`;
}

export function parseLooseDecimal(value: string): Decimal | null {
  const normalized = normalizeLooseNumericString(value);

  if (!normalized) {
    return null;
  }

  try {
    return new Decimal(normalized);
  } catch {
    return null;
  }
}

function toDecimal(value: Decimal.Value, fallback?: Decimal): Decimal {
  if (value instanceof Decimal) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = parseLooseDecimal(value);

    if (!parsed) {
      return fallback ?? new Decimal(0);
    }

    return parsed;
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
