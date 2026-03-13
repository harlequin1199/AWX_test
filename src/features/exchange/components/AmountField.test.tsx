import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AmountField } from './AmountField';

describe('AmountField', () => {
  it('commits the current value when the user presses Enter', async () => {
    const user = userEvent.setup();
    const handleBlur = vi.fn();

    render(
      <AmountField
        label="Отдаю"
        value="10000"
        min="10000"
        max="70000000"
        step="100"
        onChange={() => {}}
        onBlur={handleBlur}
        scale={null}
      />,
    );

    await user.click(screen.getByLabelText('Отдаю amount'));
    await user.keyboard('{Enter}');

    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('keeps the raw permissive input value visible while editing', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <AmountField
        label="РћС‚РґР°СЋ"
        value="12 345,67"
        min="10000"
        max="70000000"
        step="100"
        onChange={handleChange}
        onBlur={() => {}}
        scale={null}
      />,
    );

    const input = screen.getByLabelText('РћС‚РґР°СЋ amount');

    await user.click(input);

    expect(input).toHaveProperty('value', '12 345,67');
  });
});
