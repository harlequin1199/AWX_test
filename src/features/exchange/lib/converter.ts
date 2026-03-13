import Decimal from 'decimal.js';

export function convertFromPrimary(value: Decimal.Value): Decimal {
  return new Decimal(value).mul(10);
}

export function convertFromSecondary(value: Decimal.Value): Decimal {
  return new Decimal(value).div(10);
}
