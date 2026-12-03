# Loan EMI Calculator

A small React component that calculates the monthly EMI, total interest and total payment for a loan.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit + component tests (Vitest + Testing Library)
npm run build
```

## How it's built

```
src/
  lib/emi.js                  pure EMI maths, no React
  lib/validate.js             input parsing + validation rules
  components/EmiCalculator.jsx UI: form, errors, results
```

The maths and the validation are kept out of the component as plain functions. That makes them easy to test on their own and to reuse, for example in a Node API that has to return the same figures.

### Formula

Reducing-balance EMI, the standard method used by Indian banks:

```
EMI = P · r · (1 + r)^n / ((1 + r)^n − 1)
r = annual rate / 12 / 100,  n = tenure in months
```

- **0% interest:** the formula becomes 0/0, so it's handled separately as `P / n`.
- **Rounding:** values stay unrounded internally and are only rounded to 2 decimals when displayed, so rounding errors don't add up across the totals.

### Validation

| Field  | Rule |
|--------|------|
| Amount | Required, numeric, ₹1,000 – ₹10,00,00,000. Commas allowed (`5,00,000`). |
| Rate   | Required, numeric, 0 – 50% per year. 0% is allowed. |
| Tenure | Required, in years or months, must come to a whole number of months between 1 month and 30 years (`2.5` years is fine, `2.33` isn't). |

UX decisions:
- An error only appears once you leave the field or press **Calculate**, so nothing turns red while you're still typing.
- The result updates live as soon as all three inputs are valid. **Calculate** reveals any remaining errors.
- Inputs are `type="text"` with `inputMode="decimal"` rather than `type="number"`. That avoids the browser's spinner and scroll-wheel quirks and lets the component's own validation produce the error messages.
- Errors use `aria-invalid` / `aria-describedby`, and the results area is `aria-live`, so screen readers get the same feedback.

### Tests

- Known value: ₹10,00,000 at 10% for 20 years → EMI ₹9,650.22, interest ₹13,16,051.95
- 0% interest, total = EMI × months, invalid arguments throw
- Empty, non-numeric, negative and out-of-range input; comma amounts; fractional tenure
- Component: renders the result, shows errors on submit, no error before a field is touched

## Possible next steps

- Amortisation schedule (month-by-month principal/interest split) with a chart
- Sliders alongside the inputs
- Prepayment / part-payment scenarios
