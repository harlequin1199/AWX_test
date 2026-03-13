import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

describe('App API debug panel', () => {
  it('shows the request and response for a manual left-to-right API check', async () => {
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 10000,
      outAmount: 150000,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Проверить слева направо' }));

    expect(await screen.findByText(/"pairId": 133/)).toBeTruthy();
    expect(await screen.findByText(/"outAmount": 150000/)).toBeTruthy();
    expect(calculatePairAmount).toHaveBeenCalledTimes(1);
  });
});
