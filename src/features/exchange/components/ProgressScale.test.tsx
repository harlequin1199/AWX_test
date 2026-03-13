import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressScale } from './ProgressScale';

describe('ProgressScale', () => {
  it('fills only the individual buttons while keeping preset buttons clickable', async () => {
    const onSelectPercent = vi.fn();
    const user = userEvent.setup();

    render(
      <ProgressScale
        ariaLabel="USDT amount presets"
        percent="60.00"
        onSelectPercent={onSelectPercent}
      />,
    );

    expect(screen.getByTestId('progress-scale-segments')).toBeTruthy();
    expect(screen.queryByTestId('progress-scale-rail')).toBeNull();
    const presetButtons = screen.getAllByRole('button');

    expect(presetButtons).toHaveLength(4);
    presetButtons.forEach((button) => {
      expect(window.getComputedStyle(button).flexGrow).toBe('1');
    });

    expect(screen.queryByTestId('progress-scale-fill')).toBeNull();
    expect(screen.getByTestId('progress-scale-fill-25')).toHaveProperty('style.width', '100%');
    expect(screen.getByTestId('progress-scale-fill-50')).toHaveProperty('style.width', '100%');
    expect(screen.getByTestId('progress-scale-fill-75')).toHaveProperty('style.width', '40%');
    expect(screen.getByTestId('progress-scale-fill-100')).toHaveProperty('style.width', '0%');
    expect(screen.getByTestId('progress-scale-label-base-75').textContent).toBe('75%');
    expect(screen.getByTestId('progress-scale-label-fill-75').textContent).toBe('75%');
    expect(screen.getByTestId('progress-scale-label-base-75')).toHaveProperty(
      'style.clipPath',
      'inset(0 0 0 40.00%)',
    );
    expect(screen.getByTestId('progress-scale-label-fill-75')).toHaveProperty(
      'style.clipPath',
      'inset(0 60.00% 0 0)',
    );
    expect(window.getComputedStyle(screen.getByTestId('progress-scale-label-fill-75')).color).toBe(
      'rgb(255, 255, 255)',
    );

    expect(screen.getByRole('button', { name: '25%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '50%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '75%' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '100%' })).toBeTruthy();
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '50%' }));

    expect(onSelectPercent).toHaveBeenCalledWith(50);
  });
});
