import { render, screen, within } from '@testing-library/react';
import { useState } from 'react';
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

  it('animates only the clicked preset when switching between preset buttons', async () => {
    const user = userEvent.setup();

    function StatefulProgressScale() {
      const [percent, setPercent] = useState('25.00');

      return (
        <ProgressScale
          ariaLabel="RUB amount presets"
          percent={percent}
          onSelectPercent={(nextPercent) => setPercent(nextPercent.toFixed(2))}
        />
      );
    }

    render(<StatefulProgressScale />);

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });

    await user.click(within(scale).getByRole('button', { name: '100%' }));

    expect(within(scale).getByTestId('progress-scale-fill-25')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-50')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-75')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-100')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(scale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(scale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(scale).getByTestId('progress-scale-fill-100')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
  });
});
