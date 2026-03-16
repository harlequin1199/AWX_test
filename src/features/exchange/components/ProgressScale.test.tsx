import { createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressScale } from './ProgressScale';

function dispatchPointerEvent(
  element: Element,
  type: 'pointerDown' | 'pointerMove' | 'pointerUp',
  clientX: number,
  pointerId: number,
) {
  const event = createEvent[type](element, { pointerId });
  Object.defineProperties(event, {
    clientX: { value: clientX },
    pageX: { value: clientX },
    x: { value: clientX },
  });
  fireEvent(element, event);
}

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

  it('renders filled segments as the dominant active layer while inactive segments stay pale', () => {
    render(
      <ProgressScale
        ariaLabel="USDT amount presets"
        percent="60.00"
        onSelectPercent={vi.fn()}
      />,
    );

    const scales = screen.getAllByRole('group', { name: 'USDT amount presets' });
    const scale = scales.at(-1);

    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }
    const firstFilledButton = within(scale).getByRole('button', { name: '25%' });
    const partiallyFilledButton = within(scale).getByRole('button', { name: '75%' });
    const inactiveButton = within(scale).getByRole('button', { name: '100%' });

    expect(window.getComputedStyle(firstFilledButton).backgroundColor).toBe('rgb(22, 138, 205)');
    expect(window.getComputedStyle(firstFilledButton).borderColor).toBe('rgb(22, 138, 205)');
    expect(window.getComputedStyle(within(scale).getByTestId('progress-scale-label-fill-25')).color).toBe(
      'rgb(255, 255, 255)',
    );
    expect(window.getComputedStyle(partiallyFilledButton).backgroundColor).toBe(
      'rgb(233, 238, 242)',
    );
    expect(window.getComputedStyle(inactiveButton).backgroundColor).toBe('rgb(233, 238, 242)');
    expect(window.getComputedStyle(inactiveButton).borderColor).toBe('rgb(219, 219, 219)');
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

  it('snaps exactly to the clicked preset stop', async () => {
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

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    await user.click(within(scale).getByRole('button', { name: '50%' }));

    expect(within(scale).getByTestId('progress-scale-fill-25')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-50')).toHaveProperty('style.width', '100%');
    expect(within(scale).getByTestId('progress-scale-fill-75')).toHaveProperty('style.width', '0%');
    expect(within(scale).getByTestId('progress-scale-fill-100')).toHaveProperty('style.width', '0%');
  });

  it('commits a non-preset percent when dragging across the scale', () => {
    const onSelectPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="25.00"
        onSelectPercent={onSelectPercent}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }
    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 400,
        height: 28,
        right: 400,
        bottom: 28,
        toJSON: () => ({}),
      } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 20, 1);
    dispatchPointerEvent(scale, 'pointerMove', 252, 1);
    dispatchPointerEvent(scale, 'pointerUp', 252, 1);

    expect(onSelectPercent).toHaveBeenCalledWith(63);
  });

  it('emits live preview percentages while dragging', () => {
    const onPreviewPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="25.00"
        onPreviewPercent={onPreviewPercent}
        onSelectPercent={vi.fn()}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 40, 1);
    dispatchPointerEvent(scale, 'pointerMove', 100, 1);
    dispatchPointerEvent(scale, 'pointerMove', 252, 1);

    expect(onPreviewPercent).toHaveBeenNthCalledWith(1, 25);
    expect(onPreviewPercent).toHaveBeenNthCalledWith(2, 63);
  });

  it('commits only on release after live preview updates', () => {
    const onPreviewPercent = vi.fn();
    const onSelectPercent = vi.fn();
    const onDragRelease = vi.fn();

    render(
      <ProgressScale
        ariaLabel="USDT amount presets"
        percent="40.00"
        onPreviewPercent={onPreviewPercent}
        onDragRelease={onDragRelease}
        onSelectPercent={onSelectPercent}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'USDT amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 40, 2);
    dispatchPointerEvent(scale, 'pointerMove', 320, 2);

    expect(onSelectPercent).not.toHaveBeenCalled();

    dispatchPointerEvent(scale, 'pointerUp', 320, 2);

    expect(onDragRelease).toHaveBeenCalledTimes(1);
    expect(onSelectPercent).toHaveBeenCalledTimes(1);
    expect(onSelectPercent).toHaveBeenCalledWith(80);
  });

  it('does not start drag preview when clicking a preset button', () => {
    const onPreviewPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="25.00"
        onPreviewPercent={onPreviewPercent}
        onSelectPercent={vi.fn()}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    const presetButton = within(scale).getByRole('button', { name: '50%' });
    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(presetButton, 'pointerDown', 150, 3);

    expect(onPreviewPercent).not.toHaveBeenCalled();
  });

  it('does not start drag preview on pointer down before movement begins', () => {
    const onPreviewPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="25.00"
        onPreviewPercent={onPreviewPercent}
        onSelectPercent={vi.fn()}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 40, 5);

    expect(onPreviewPercent).not.toHaveBeenCalled();
  });

  it('supports dragging when the pointer starts on a preset button surface', () => {
    const onPreviewPercent = vi.fn();
    const onSelectPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="25.00"
        onPreviewPercent={onPreviewPercent}
        onSelectPercent={onSelectPercent}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    const presetButton = within(scale).getByRole('button', { name: '50%' });
    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(presetButton, 'pointerDown', 150, 4);
    dispatchPointerEvent(scale, 'pointerMove', 252, 4);
    dispatchPointerEvent(scale, 'pointerUp', 252, 4);

    expect(onPreviewPercent).toHaveBeenCalledWith(63);
    expect(onSelectPercent).toHaveBeenCalledWith(63);
  });

  it('disables the last preset transition as soon as dragging begins after a preset selection', () => {
    render(
      <ProgressScale
        ariaLabel="RUB amount presets"
        percent="50.00"
        onSelectPercent={vi.fn()}
        animatedStop={50}
        animationToken={1}
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }

    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    expect(within(scale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );

    dispatchPointerEvent(scale, 'pointerDown', 150, 6);
    dispatchPointerEvent(scale, 'pointerMove', 252, 6);

    expect(within(scale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(scale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'none',
    );
  });

  it('ignores drag interaction when the scale is disabled', () => {
    const onSelectPercent = vi.fn();

    render(
      <ProgressScale
        ariaLabel="USDT amount presets"
        percent="40.00"
        onSelectPercent={onSelectPercent}
        disabled
      />,
    );

    const scale = screen.getAllByRole('group', { name: 'USDT amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }
    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 400,
        height: 28,
        right: 400,
        bottom: 28,
        toJSON: () => ({}),
      } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 40, 2);
    dispatchPointerEvent(scale, 'pointerMove', 320, 2);
    dispatchPointerEvent(scale, 'pointerUp', 320, 2);

    expect(onSelectPercent).not.toHaveBeenCalled();
  });

  it('commits an in-flight drag even if the scale becomes disabled before pointer up', () => {
    const onSelectPercent = vi.fn();

    function StatefulProgressScale() {
      const [isDisabled, setIsDisabled] = useState(false);

      return (
        <ProgressScale
          ariaLabel="USDT amount presets"
          percent="40.00"
          disabled={isDisabled}
          onPreviewPercent={() => setIsDisabled(true)}
          onSelectPercent={onSelectPercent}
        />
      );
    }

    render(<StatefulProgressScale />);

    const scale = screen.getAllByRole('group', { name: 'USDT amount presets' }).at(-1);
    expect(scale).toBeTruthy();
    if (!scale) {
      throw new Error('Expected progress scale group to be rendered');
    }
    vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 400,
      height: 28,
      right: 400,
      bottom: 28,
      toJSON: () => ({}),
    } as DOMRect);

    dispatchPointerEvent(scale, 'pointerDown', 40, 3);
    dispatchPointerEvent(scale, 'pointerMove', 320, 3);
    dispatchPointerEvent(scale, 'pointerUp', 320, 3);

    expect(onSelectPercent).toHaveBeenCalledWith(80);
  });
});
