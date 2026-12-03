export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // ₹1,000 to ₹10 crore
  rate: { min: 0, max: 50 }, // annual %
  months: { min: 1, max: 360 }, // up to 30 years
};

const NUMBER_PATTERN = /^\d+(\.\d+)?$/;

function parse(raw) {
  const value = String(raw ?? '').replace(/,/g, '').trim();
  if (value === '') return { empty: true };
  if (!NUMBER_PATTERN.test(value)) return { invalid: true };
  return { number: Number(value) };
}

const inr = (n) => n.toLocaleString('en-IN');

/**
 * Validates raw form input (strings, as typed).
 * Returns { errors, values }. `values` is null unless every field is valid.
 */
export function validateLoanInput({ amount, rate, tenure, tenureUnit }) {
  const errors = {};

  const a = parse(amount);
  if (a.empty) errors.amount = 'Enter a loan amount.';
  else if (a.invalid) errors.amount = 'Amount must be a positive number.';
  else if (a.number < LIMITS.amount.min || a.number > LIMITS.amount.max)
    errors.amount = `Amount must be between ₹${inr(LIMITS.amount.min)} and ₹${inr(LIMITS.amount.max)}.`;

  const r = parse(rate);
  if (r.empty) errors.rate = 'Enter an interest rate.';
  else if (r.invalid) errors.rate = 'Rate must be a number, e.g. 8.5.';
  else if (r.number < LIMITS.rate.min || r.number > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}% per year.`;

  const t = parse(tenure);
  let months = null;
  if (t.empty) errors.tenure = 'Enter a tenure.';
  else if (t.invalid) errors.tenure = 'Tenure must be a positive number.';
  else {
    months = tenureUnit === 'years' ? t.number * 12 : t.number;
    if (!Number.isInteger(months))
      errors.tenure =
        tenureUnit === 'years'
          ? 'Tenure in years must convert to whole months (e.g. 2.5 years).'
          : 'Tenure in months must be a whole number.';
    else if (months < LIMITS.months.min || months > LIMITS.months.max)
      errors.tenure = `Tenure must be between ${LIMITS.months.min} month and ${LIMITS.months.max / 12} years.`;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    errors,
    values: valid ? { principal: a.number, annualRate: r.number, months } : null,
  };
}
