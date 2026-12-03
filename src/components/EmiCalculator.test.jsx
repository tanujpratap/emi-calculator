import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmiCalculator from './EmiCalculator.jsx';

afterEach(cleanup);

describe('<EmiCalculator />', () => {
  it('shows EMI and total interest for valid input', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.type(screen.getByLabelText('Loan amount (₹)'), '1000000');
    await user.type(screen.getByLabelText('Interest rate (% per year)'), '10');
    await user.type(screen.getByLabelText('Tenure'), '20');

    expect(screen.getByTestId('emi').textContent).toContain('9,650.22');
    expect(screen.getByTestId('interest').textContent).toContain('13,16,051.95');
  });

  it('shows validation errors on submit when empty', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.queryByTestId('emi')).toBeNull();
  });

  it('does not show an error before the field is touched', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.type(screen.getByLabelText('Loan amount (₹)'), '5');
    expect(screen.queryByRole('alert')).toBeNull();

    await user.tab();
    expect(screen.getByRole('alert').textContent).toMatch(/between/);
  });
});
