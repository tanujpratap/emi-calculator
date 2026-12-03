import { describe, expect, it } from 'vitest';
import { calculateEmi } from './emi.js';
import { validateLoanInput } from './validate.js';

describe('calculateEmi', () => {
  it('matches a known value: ₹10,00,000 at 10% for 20 years', () => {
    const { emi, totalInterest } = calculateEmi(1000000, 10, 240);
    expect(emi).toBeCloseTo(9650.22, 2);
    expect(totalInterest).toBeCloseTo(1316052.03, 0);
  });

  it('handles 0% interest without dividing by zero', () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });

  it('total payment equals EMI × months', () => {
    const { emi, totalPayment } = calculateEmi(500000, 8.5, 60);
    expect(totalPayment).toBeCloseTo(emi * 60, 6);
  });

  it('rejects invalid arguments', () => {
    expect(() => calculateEmi(0, 10, 12)).toThrow(RangeError);
    expect(() => calculateEmi(1000, -1, 12)).toThrow(RangeError);
    expect(() => calculateEmi(1000, 10, 0)).toThrow(RangeError);
  });
});

describe('validateLoanInput', () => {
  const ok = { amount: '500000', rate: '8.5', tenure: '5', tenureUnit: 'years' };

  it('accepts valid input and converts years to months', () => {
    const { errors, values } = validateLoanInput(ok);
    expect(errors).toEqual({});
    expect(values).toEqual({ principal: 500000, annualRate: 8.5, months: 60 });
  });

  it('accepts comma-formatted amounts', () => {
    expect(validateLoanInput({ ...ok, amount: '5,00,000' }).values.principal).toBe(500000);
  });

  it('flags empty fields', () => {
    const { errors, values } = validateLoanInput({ amount: '', rate: '', tenure: '', tenureUnit: 'years' });
    expect(Object.keys(errors)).toEqual(['amount', 'rate', 'tenure']);
    expect(values).toBeNull();
  });

  it('flags non-numeric and negative values', () => {
    expect(validateLoanInput({ ...ok, amount: 'abc' }).errors.amount).toBeDefined();
    expect(validateLoanInput({ ...ok, rate: '-2' }).errors.rate).toBeDefined();
    expect(validateLoanInput({ ...ok, tenure: '1e3' }).errors.tenure).toBeDefined();
  });

  it('enforces ranges', () => {
    expect(validateLoanInput({ ...ok, amount: '999' }).errors.amount).toBeDefined();
    expect(validateLoanInput({ ...ok, rate: '51' }).errors.rate).toBeDefined();
    expect(validateLoanInput({ ...ok, tenure: '31' }).errors.tenure).toBeDefined();
  });

  it('requires whole months', () => {
    expect(validateLoanInput({ ...ok, tenure: '2.5' }).values.months).toBe(30);
    expect(validateLoanInput({ ...ok, tenure: '2.33' }).errors.tenure).toBeDefined();
    expect(validateLoanInput({ ...ok, tenure: '12.5', tenureUnit: 'months' }).errors.tenure).toBeDefined();
  });

  it('allows 0% interest', () => {
    expect(validateLoanInput({ ...ok, rate: '0' }).errors).toEqual({});
  });
});
