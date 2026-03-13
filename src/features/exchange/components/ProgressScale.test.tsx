import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressScale } from './ProgressScale';

describe('ProgressScale', () => {
  it('renders an exact progress indicator while keeping preset buttons clickable actions', async () => {
    const onSelectPercent = vi.fn();
    const user = userEvent.setup();

    render(
      <ProgressScale
        ariaLabel="USDT amount presets"
        percent="37.50"
        onSelectPercent={onSelectPercent}
      />,
    );

    expect(screen.getByTestId('progress-scale-fill')).toHaveProperty('style.width', '37.5%');
    expect(screen.getByRole('button', { name: '25%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '50%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '75%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '100%' })).toBeTruthy();
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '50%' }));

    expect(onSelectPercent).toHaveBeenCalledWith(50);
  });
});
