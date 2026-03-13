import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

const { calculatePairAmount } = vi.hoisted(() => ({
  calculatePairAmount: vi.fn(),
}));

vi.mock('./api/client', async () => {
  const actual = await vi.importActual<typeof import('./api/client')>('./api/client');

  return {
    ...actual,
    calculatePairAmount,
  };
});

describe('App overlay integration', () => {
  it('renders the design overlay controls alongside the app', async () => {
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 10000,
      outAmount: 150000,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(screen.getByRole('button', { name: 'Hide overlay' })).toBeTruthy();
    expect(screen.getByRole('slider', { name: 'Overlay opacity' })).toBeTruthy();
  });
});
