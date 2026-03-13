import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AmountField } from './AmountField';

const giveLabel = 'RUB';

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

  it('uses mobile mockup typography and spacing for the 380px layout', () => {
    const { container } = render(
      <AmountField
        label={giveLabel}
        value="10000"
        onChange={() => {}}
        onBlur={() => {}}
        scale={null}
      />,
    );

    const label = screen.getAllByText(giveLabel).at(-1);
    const input = screen.getAllByLabelText(`${giveLabel} amount`).at(-1);
    const divider = container.querySelector('hr');

    expect(label).toBeTruthy();
    expect(input).toBeTruthy();
    expect(window.getComputedStyle(label!).fontSize).toBe('41px');
    expect(window.getComputedStyle(label!).fontWeight).toBe('700');
    expect(window.getComputedStyle(input!).fontSize).toBe('59px');
    expect(window.getComputedStyle(input!).fontWeight).toBe('500');
    expect(divider).toBeTruthy();
    expect(window.getComputedStyle(divider!).marginTop).toBe('17px');
    expect(window.getComputedStyle(divider!).marginBottom).toBe('10px');
  });
});
