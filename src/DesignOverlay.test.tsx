import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { DesignOverlay } from './DesignOverlay';

describe('DesignOverlay', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the overlay image with the expected default styles', () => {
    render(<DesignOverlay />);

    const overlay = screen.getByAltText('Design overlay');
    const panel = screen.getByTestId('design-overlay-panel');

    expect(overlay.getAttribute('src')).toBe('/maket.png');
    expect(overlay).toHaveProperty('tagName', 'IMG');
    expect(overlay.className).toContain('MuiBox-root');
    expect(panel.className).toContain('MuiPaper-root');
    expect(panel.getAttribute('data-testid')).toBe('design-overlay-panel');
  });

  it('anchors the control panel to the bottom-right corner of the viewport', () => {
    render(<DesignOverlay />);

    const panel = screen.getByTestId('design-overlay-panel');
    const panelStyles = window.getComputedStyle(panel);

    expect(panel).toHaveProperty('tagName', 'DIV');
    expect(panel.className).toContain('MuiPaper-root');
    expect(panelStyles.position).toBe('fixed');
    expect(panelStyles.right).toBe('12px');
    expect(panelStyles.bottom).toBe('12px');
  });

  it('keeps the control panel interactive and hides the overlay via button', async () => {
    const user = userEvent.setup();

    render(<DesignOverlay />);

    const toggleButton = screen.getByRole('button', { name: 'Hide overlay' });

    await user.click(toggleButton);

    expect(screen.queryByAltText('Design overlay')).toBeNull();
    expect(screen.getByRole('button', { name: 'Show overlay' })).toBeTruthy();
    expect(screen.getByRole('slider', { name: 'Overlay opacity' })).toBeTruthy();
  });

  it('updates overlay opacity from the slider', async () => {
    render(<DesignOverlay />);

    const slider = screen.getByRole('slider', { name: 'Overlay opacity' });

    fireEvent.change(slider, { target: { value: '0.8' } });

    expect(slider).toHaveProperty('value', '0.8');
  });

  it('toggles overlay visibility with Ctrl + Shift + O', () => {
    render(<DesignOverlay />);

    fireEvent.keyDown(window, {
      key: 'O',
      ctrlKey: true,
      shiftKey: true,
    });

    expect(screen.queryByAltText('Design overlay')).toBeNull();
    expect(screen.getByRole('button', { name: 'Show overlay' })).toBeTruthy();
  });
});
