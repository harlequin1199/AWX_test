import { useEffect, useState } from 'react';
import Decimal from 'decimal.js';

type UseEditableAmountOptions = {
  committedValue: string;
  parse: (rawValue: string) => Decimal | null;
  normalize: (value: Decimal) => string;
  onCommit: (nextValue: string) => void;
};

export function useEditableAmount({
  committedValue,
  parse,
  normalize,
  onCommit,
}: UseEditableAmountOptions) {
  const [displayValue, setDisplayValue] = useState(committedValue);

  useEffect(() => {
    setDisplayValue(committedValue);
  }, [committedValue]);

  const commitValue = () => {
    const parsedValue = parse(displayValue);
    const nextCommittedValue = parsedValue
      ? normalize(parsedValue)
      : committedValue;

    setDisplayValue(nextCommittedValue);

    if (nextCommittedValue !== committedValue) {
      onCommit(nextCommittedValue);
    }
  };

  return {
    committedValue,
    displayValue,
    setDisplayValue,
    commitValue,
  };
}
