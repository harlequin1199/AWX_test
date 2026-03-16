import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { exchangeTokens } from './features/exchange/theme/tokens';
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

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'],
};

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

describe('App exchange form', () => {
  beforeEach(() => {
    calculatePairAmount.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('loads the initial quote from the API and derives the right-side range from price', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledWith({
        inAmount: 10000,
        outAmount: null,
      });
    });

    const amountInputs = screen.getAllByRole('textbox');

    await waitFor(() => {
      expect(amountInputs[1]).toHaveProperty('value', '150000.00');
    });
  });

  it('keeps the right field neutral and disabled while the first quote is still pending', async () => {
    calculatePairAmount.mockImplementationOnce(() => new Promise(() => {}));

    render(<App />);
    const rightGroup = screen.getByRole('group', { name: 'USDT exchange amount' });
    const rightAmount = within(rightGroup).getByRole('textbox', { name: 'USDT amount' });

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledWith({
        inAmount: 10000,
        outAmount: null,
      });
    });

    expect(rightAmount).toBeTruthy();
    expect(rightAmount).toHaveProperty('disabled', true);
    expect(rightAmount).toHaveProperty('value', '');
    expect(rightAmount).not.toHaveProperty('value', '10000.00');
    expect(rightAmount).not.toHaveProperty('value', '150000.00');
  });

  it('hydrates the right field from the first successful quote and uses the API-derived range for right-side presets', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 17507500,
      outAmount: 262612500,
      isStraight: false,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    const rightGroup = screen.getByRole('group', { name: 'USDT exchange amount' });
    const rightAmount = within(rightGroup).getByRole('textbox', { name: 'USDT amount' });

    expect(rightAmount).toHaveProperty('disabled', true);
    expect(rightAmount).toHaveProperty('value', '');

    await waitFor(() => {
      expect(rightAmount).toHaveProperty('disabled', false);
    });

    await waitFor(() => {
      expect(rightAmount).toHaveProperty('value', '150000.00');
    });

    await user.click(screen.getAllByRole('button', { name: '25%' })[1]);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: null,
        outAmount: 262612500,
      });
    });
  });

  it('keeps the idle state visually quiet after the initial quote loads', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const leftGroup = screen.getByRole('group', { name: 'RUB exchange amount' });
    const rightGroup = screen.getByRole('group', { name: 'USDT exchange amount' });

    expect(within(leftGroup).queryByText(/10.?000/i)).toBeNull();
    expect(within(leftGroup).queryByText(/70.?000.?000/i)).toBeNull();
    expect(within(leftGroup).queryByText(/steps? of 100/i)).toBeNull();
    expect(within(leftGroup).queryByText(/normaliz|round/i)).toBeNull();

    expect(within(rightGroup).queryByText(/decimal/i)).toBeNull();
    expect(within(rightGroup).queryByText(/normaliz/i)).toBeNull();
    expect(within(rightGroup).queryByText(/blur|enter/i)).toBeNull();
    expect(screen.queryByText(/loading the first quote/i)).toBeNull();
    expect(screen.queryByText(/couldn.?t update the quote/i)).toBeNull();
  });

  it('shows a clear waiting state while the initial quote is loading', async () => {
    calculatePairAmount.mockImplementationOnce(() => new Promise(() => {}));

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const rightGroup = screen.getByRole('group', { name: 'USDT exchange amount' });
    const rightAmount = within(rightGroup).getByRole('textbox', { name: 'USDT amount' });

    expect(screen.getByText(/loading.*quote|quote.*loading|waiting.*quote/i)).toBeTruthy();
    expect(within(rightGroup).getByText(/loading|waiting/i)).toBeTruthy();
    expect(rightAmount).toHaveProperty('disabled', true);
  });

  it('shows retry-oriented error copy instead of only rendering the raw API error', async () => {
    calculatePairAmount.mockRejectedValueOnce(new Error('API unavailable'));

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(
      await screen.findByText(/couldn.?t update the quote|try again|please try again/i),
    ).toBeTruthy();
    expect(screen.queryByText(/^API unavailable$/)).toBeNull();
  });

  it('renders a stronger active scale segment against pale inactive segments', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 17507500,
      outAmount: 262612500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const primaryScale = screen.getByRole('group', { name: 'RUB amount presets' });

    await user.click(within(primaryScale).getByRole('button', { name: '25%' }));

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(2);
    });

    const activeButton = within(primaryScale).getByRole('button', { name: '25%' });
    const inactiveButton = within(primaryScale).getByRole('button', { name: '50%' });
    const activeFill = within(primaryScale).getByTestId('progress-scale-fill-25');

    expect(window.getComputedStyle(activeButton).backgroundColor).toBe('rgb(22, 138, 205)');
    expect(window.getComputedStyle(activeFill).backgroundColor).toBe('rgb(22, 138, 205)');
    expect(window.getComputedStyle(within(primaryScale).getByTestId('progress-scale-label-fill-25')).color).toBe(
      'rgb(255, 255, 255)',
    );
    expect(window.getComputedStyle(inactiveButton).backgroundColor).toBe('rgb(233, 238, 242)');
    expect(window.getComputedStyle(inactiveButton).borderColor).toBe('rgb(219, 219, 219)');
    expect(window.getComputedStyle(activeButton).borderColor).toBe('rgb(22, 138, 205)');
  });

  it('keeps the UI stripped to mockup-visible elements only', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryAllByText('Exchange form preview')).toHaveLength(0);
    expect(screen.queryAllByText(/Минимальная версия формы расчета/i)).toHaveLength(0);
    expect(screen.queryAllByText(/Exact position/i)).toHaveLength(0);
    expect(screen.queryAllByText(/Min .* Max .* Step/i)).toHaveLength(0);
    expect(screen.queryByRole('button', { name: '+10' })).toBeNull();
    expect(screen.queryByRole('button', { name: '-10' })).toBeNull();
    expect(screen.queryByRole('button', { name: /hide overlay/i })).toBeNull();
    expect(screen.queryByRole('slider', { name: /overlay opacity/i })).toBeNull();
  });

  it('renders percentage controls as toggle buttons', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const percentButtons = screen.getAllByRole('button', { name: '25%' });

    expect(percentButtons.length).toBeGreaterThanOrEqual(2);
    percentButtons.forEach((button) => {
      expect(button.className).toContain('MuiToggleButton');
    });
  });

  it('renders both exchange amount regions with their preset controls', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(screen.getAllByRole('group', { name: 'RUB exchange amount' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('group', { name: 'USDT exchange amount' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('group', { name: 'RUB amount presets' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('group', { name: 'USDT amount presets' }).length).toBeGreaterThan(0);
  });

  it('does not request on every keystroke but recalculates on left blur commits', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      ...startupResponse,
      inAmount: 10100,
      outAmount: 151500,
    });

    const user = userEvent.setup();

    render(<App />);

    const [leftAmount] = await screen.findAllByRole('textbox');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    await user.clear(leftAmount);
    await user.type(leftAmount, '10100');

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);

    await user.tab();

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: 10100,
        outAmount: null,
      });
    });
  });

  it('recalculates through the API for right-side Enter commits', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 20000,
      outAmount: 300000,
      isStraight: false,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    const amountInputs = await screen.findAllByRole('textbox');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    await user.clear(amountInputs[1]);
    await user.type(amountInputs[1], '300000');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: null,
        outAmount: 300000,
      });
    });

    await waitFor(() => {
      expect(amountInputs[0]).toHaveProperty('value', '20000');
    });
  });

  it('keeps permissive input local until blur and commits a step-normalized canonical value', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      ...startupResponse,
      inAmount: 123456.79,
      outAmount: 1851851.85,
    });

    const user = userEvent.setup();

    render(<App />);

    const [leftAmount] = await screen.findAllByRole('textbox');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    await user.clear(leftAmount);
    await user.type(leftAmount, '123 456,789');

    expect(leftAmount).toHaveProperty('value', '123 456,789');
    expect(calculatePairAmount).toHaveBeenCalledTimes(1);

    await user.tab();

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: 123500,
        outAmount: null,
      });
    });

    await waitFor(() => {
      expect(leftAmount).toHaveProperty('value', '123500');
    });
  });

  it('commits permissive pasted separators from the right input only on Enter', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 82304.53,
      outAmount: 1234567.89,
      isStraight: false,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    const amountInputs = await screen.findAllByRole('textbox');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    await user.clear(amountInputs[1]);
    await user.type(amountInputs[1], "1 234`567,891");

    expect(amountInputs[1]).toHaveProperty('value', "1 234`567,891");
    expect(calculatePairAmount).toHaveBeenCalledTimes(1);

    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: null,
        outAmount: 1234567.89,
      });
    });

    await waitFor(() => {
      expect(amountInputs[1]).toHaveProperty('value', '1234567.89');
    });
  });

  it('commits percent button changes through the API', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 17507500,
      outAmount: 262612500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    await user.click(screen.getAllByRole('button', { name: '25%' })[0]);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenNthCalledWith(2, {
        inAmount: 17507500,
        outAmount: null,
      });
    });
  });

  it('moves the primary scale to the clicked preset position immediately', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockImplementationOnce(() => new Promise(() => {}));

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const primaryScale = screen.getByRole('group', { name: 'RUB amount presets' });

    await user.click(within(primaryScale).getByRole('button', { name: '50%' }));

    expect(within(primaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.width',
      '100%',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.width',
      '100%',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.width',
      '0%',
    );
  });

  it('commits drag-selected percent through the quote update flow', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 44103700,
      outAmount: 661555500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });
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

    dispatchPointerEvent(scale, 'pointerDown', 12, 1);
    dispatchPointerEvent(scale, 'pointerMove', 252, 1);
    dispatchPointerEvent(scale, 'pointerUp', 252, 1);

    await waitFor(() =>
      expect(calculatePairAmount).toHaveBeenLastCalledWith({
        inAmount: 44103700,
        outAmount: null,
      }),
    );
  });

  it('updates both inputs locally while dragging before commit', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 44103700,
      outAmount: 661555500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });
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

    dispatchPointerEvent(scale, 'pointerDown', 12, 1);
    dispatchPointerEvent(scale, 'pointerMove', 252, 1);

    expect(screen.getByRole('textbox', { name: 'RUB amount' })).toHaveProperty('value', '44103700');
    expect(screen.getByRole('textbox', { name: 'USDT amount' })).toHaveProperty(
      'value',
      expect.stringMatching(/6615/),
    );
    expect(calculatePairAmount).toHaveBeenCalledTimes(1);
  });

  it('shows an approximate marker on the secondary value only while dragging', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 44103700,
      outAmount: 661555500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });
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

    dispatchPointerEvent(scale, 'pointerDown', 12, 1);
    dispatchPointerEvent(scale, 'pointerMove', 252, 1);

    expect(screen.getByDisplayValue(/≈/)).toBeTruthy();

    dispatchPointerEvent(scale, 'pointerUp', 252, 1);

    await waitFor(() => {
      expect(screen.queryByDisplayValue(/≈/)).toBeNull();
    });
  });

  it('dims the secondary amount while it is showing a drag preview', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 44103700,
      outAmount: 661555500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });
    const secondaryInput = screen.getByRole('textbox', { name: 'USDT amount' });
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

    expect(window.getComputedStyle(secondaryInput).opacity).not.toBe('0.68');

    dispatchPointerEvent(scale, 'pointerDown', 12, 7);
    dispatchPointerEvent(scale, 'pointerMove', 252, 7);

    expect(window.getComputedStyle(secondaryInput).opacity).toBe('0.68');

    dispatchPointerEvent(scale, 'pointerUp', 252, 7);

    await waitFor(() => {
      expect(window.getComputedStyle(secondaryInput).opacity).not.toBe('0.68');
    });
  });

  it('keeps the secondary approximate drag value visible while the primary commit request is pending', async () => {
    let resolveRecalculation: ((value: typeof startupResponse) => void) | undefined;

    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRecalculation = resolve;
        }),
    );

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'RUB amount presets' });
    const secondaryInput = screen.getByRole('textbox', { name: 'USDT amount' });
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

    dispatchPointerEvent(scale, 'pointerDown', 12, 8);
    dispatchPointerEvent(scale, 'pointerMove', 252, 8);

    const approximateValue = secondaryInput.getAttribute('value');

    expect(approximateValue).toMatch(/≈/);
    expect(window.getComputedStyle(secondaryInput).opacity).toBe('0.68');

    dispatchPointerEvent(scale, 'pointerUp', 252, 8);

    expect(secondaryInput.getAttribute('value')).toBe(approximateValue);
    expect(window.getComputedStyle(secondaryInput).opacity).toBe('0.68');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(2);
    });

    resolveRecalculation?.({
      inAmount: 44103700,
      outAmount: 661555500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    await waitFor(() => {
      expect(secondaryInput.getAttribute('value')).toBe('661555500.00');
    });

    expect(window.getComputedStyle(secondaryInput).opacity).not.toBe('0.68');
  });

  it('keeps the primary approximate drag value visible while the secondary commit request is pending', async () => {
    let resolveRecalculation:
      | ((value: {
          inAmount: number;
          outAmount: number;
          isStraight: boolean;
          price: [string, string];
        }) => void)
      | undefined;

    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRecalculation = resolve;
        }),
    );

    render(<App />);
    await screen.findByDisplayValue('10000');

    const scale = screen.getByRole('group', { name: 'USDT amount presets' });
    const primaryInput = screen.getByRole('textbox', { name: 'RUB amount' });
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

    dispatchPointerEvent(scale, 'pointerDown', 12, 9);
    dispatchPointerEvent(scale, 'pointerMove', 252, 9);

    const approximateValue = primaryInput.getAttribute('value');

    expect(approximateValue).toMatch(/≈/);
    expect(window.getComputedStyle(primaryInput).opacity).toBe('0.68');

    dispatchPointerEvent(scale, 'pointerUp', 252, 9);

    expect(primaryInput.getAttribute('value')).toBe(approximateValue);
    expect(window.getComputedStyle(primaryInput).opacity).toBe('0.68');

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(2);
    });

    resolveRecalculation?.({
      inAmount: 46666666.67,
      outAmount: 661555500,
      isStraight: false,
      price: ['15', '0.06666667'],
    });

    await waitFor(() => {
      expect(primaryInput.getAttribute('value')).toBe('46666700');
    });

    expect(window.getComputedStyle(primaryInput).opacity).not.toBe('0.68');
  });

  it('starts the same preset fill animation on both scales immediately after a preset click', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockImplementationOnce(() => new Promise(() => {}));

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const primaryScale = screen.getByRole('group', { name: 'RUB amount presets' });
    const secondaryScale = screen.getByRole('group', { name: 'USDT amount presets' });

    await user.click(within(primaryScale).getByRole('button', { name: '25%' }));

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    expect(within(primaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.width',
      '100%',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.width',
      '100%',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
  });

  it('switches manual commit animation to the matching segment instead of keeping the previous preset active', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 17507500,
      outAmount: 262612500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 20000,
      outAmount: 300000,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const primaryScale = screen.getByRole('group', { name: 'RUB amount presets' });
    const secondaryScale = screen.getByRole('group', { name: 'USDT amount presets' });

    await user.click(within(primaryScale).getByRole('button', { name: '25%' }));

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(2);
    });

    const [leftAmount] = screen.getAllByRole('textbox');

    await user.clear(leftAmount);
    await user.type(leftAmount, '42000000');
    await user.tab();

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(3);
    });

    expect(within(primaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
  });

  it('animates only the matching segment on both scales after a manual commit', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockImplementationOnce(() => new Promise(() => {}));

    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    const [leftAmount] = screen.getAllByRole('textbox');
    const primaryScale = screen.getByRole('group', { name: 'RUB amount presets' });
    const secondaryScale = screen.getByRole('group', { name: 'USDT amount presets' });

    await user.clear(leftAmount);
    await user.type(leftAmount, '42000000');
    await user.tab();

    expect(within(primaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
    expect(within(primaryScale).getByTestId('progress-scale-fill-100')).toHaveProperty(
      'style.transition',
      'none',
    );

    expect(within(secondaryScale).getByTestId('progress-scale-fill-25')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-50')).toHaveProperty(
      'style.transition',
      'none',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-75')).toHaveProperty(
      'style.transition',
      'width 160ms ease',
    );
    expect(within(secondaryScale).getByTestId('progress-scale-fill-100')).toHaveProperty(
      'style.transition',
      'none',
    );
  });

  it('limits recalculation requests to one per second', async () => {
    vi.useFakeTimers();

    calculatePairAmount.mockResolvedValueOnce(startupResponse);
    calculatePairAmount.mockResolvedValueOnce({
      inAmount: 17507500,
      outAmount: 262612500,
      isStraight: true,
      price: ['15', '0.06666667'],
    });

    render(<App />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('button', { name: '25%' })[0]).toHaveProperty('disabled', false);

    fireEvent.click(screen.getAllByRole('button', { name: '25%' })[0]);

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(500);

    expect(calculatePairAmount).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(500);
    await Promise.resolve();
    expect(calculatePairAmount).toHaveBeenCalledTimes(2);
  });

  it('shows loading and error states in a minimal form UI', async () => {
    let rejectRequest: ((reason?: unknown) => void) | undefined;
    calculatePairAmount.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject;
        }),
    );

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText('Updating quote...')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    const leftInputs = screen.getAllByRole('textbox');
    const percentButtons = screen.getAllByRole('button', { name: '25%' });
    expect(leftInputs.at(-1)).toHaveProperty('disabled', true);
    expect(percentButtons.at(-1)).toHaveProperty('disabled', true);
    expect(screen.getByText(/loading the first quote/i)).toBeTruthy();

    rejectRequest?.(new Error('API unavailable'));

    expect(await screen.findByText(/couldn.?t update the quote/i)).toBeTruthy();
    expect(screen.queryByText('API unavailable')).toBeNull();
  });

  it('renders the exchange form inside the responsive layout shell', async () => {
    calculatePairAmount.mockResolvedValueOnce(startupResponse);

    render(<App />);

    await waitFor(() => {
      expect(calculatePairAmount).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryAllByTestId('mobile-frame')).toHaveLength(0);

    const [layoutShell] = screen.getAllByTestId('exchange-layout');
    const [sectionStack] = screen.getAllByTestId('exchange-sections');

    expect(window.getComputedStyle(layoutShell).backgroundColor).toBe('rgb(255, 255, 255)');
    expect(window.getComputedStyle(sectionStack).gap).toBe(exchangeTokens.spacing.sectionGap);
    expect(window.getComputedStyle(sectionStack).alignItems).toBe('stretch');
    expect(document.head.textContent).toContain(
      `@media (min-width:${exchangeTokens.breakpoints.rowMin})`,
    );
    expect(document.head.textContent).toContain(
      `@media (min-width:${exchangeTokens.breakpoints.wideMin})`,
    );
    expect(document.head.textContent).toContain(exchangeTokens.spacing.shellPaddingXWide);
    expect(document.head.textContent).toContain('justify-content:center');
    expect(document.head.textContent).not.toContain('max-width:364px');
  });
});
