import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AmountField } from './AmountField';
import { exchangeTokens } from '../theme/tokens';

const giveLabel = 'RUB';

afterEach(() => {
  cleanup();
});

describe('AmountField', () => {
  it('commits the current value when the user presses Enter', async () => {
    const user = userEvent.setup();
    const handleBlur = vi.fn();

    render(
      <AmountField
        label={giveLabel}
        value="10000"
        onChange={() => {}}
        onBlur={handleBlur}
        scale={null}
      />,
    );

    await user.click(screen.getByLabelText(`${giveLabel} amount`));
    await user.keyboard('{Enter}');

    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('keeps the raw permissive input value visible while editing', async () => {
    const user = userEvent.setup();

    render(
      <AmountField
        label={giveLabel}
        value="12 345,67"
        onChange={() => {}}
        onBlur={() => {}}
        scale={null}
      />,
    );

    const input = screen.getAllByLabelText(`${giveLabel} amount`).at(-1);

    expect(input).toBeTruthy();

    await user.click(input!);

    expect(input).toHaveProperty('value', '12 345,67');
  });

  it('associates the visible label with the textbox', () => {
    render(
      <AmountField
        label={giveLabel}
        value="10000"
        onChange={() => {}}
        onBlur={() => {}}
        scale={null}
      />,
    );

    expect(screen.getByLabelText(/^RUB$/)).toBeTruthy();
  });

  it('renders the refreshed amount field structure with label, input, and divider roles intact', () => {
    const { container } = render(
      <AmountField
        label={giveLabel}
        value="10000"
        onChange={() => {}}
        onBlur={() => {}}
        scale={null}
      />,
    );

    const fieldGroups = screen.getAllByRole('group', { name: `${giveLabel} exchange amount` });
    const header = container.querySelector('[data-testid="amount-field-header"]');
    const input = screen.getAllByRole('textbox', { name: `${giveLabel} amount` }).at(-1);
    const divider = container.querySelector('[data-testid="amount-field-divider"]');

    expect(fieldGroups.length).toBeGreaterThan(0);
    expect(header).toBeTruthy();
    expect(window.getComputedStyle(header!).alignItems).toBe('center');
    expect(input).toBeTruthy();
    expect(window.getComputedStyle(input!).fontSize).toBe(exchangeTokens.typography.amount.fontSize);
    expect(window.getComputedStyle(input!).fontWeight).toBe(
      String(exchangeTokens.typography.amount.fontWeight),
    );
    expect(divider).toBeTruthy();
    expect(window.getComputedStyle(divider!).marginTop).toBe(exchangeTokens.spacing.fieldDividerTop);
    expect(window.getComputedStyle(divider!).marginBottom).toBe(
      exchangeTokens.spacing.fieldDividerBottom,
    );
  });
});
