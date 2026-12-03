/**
 * Reducing-balance EMI:
 *   EMI = P · r · (1 + r)^n / ((1 + r)^n − 1)
 * where r = annual rate / 12 / 100 and n = tenure in months.
 *
 * Values are returned unrounded; rounding is a display concern.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  if (!(principal > 0) || !(months > 0) || !(annualRatePercent >= 0)) {
    throw new RangeError('principal and months must be > 0, rate must be >= 0');
  }

  const r = annualRatePercent / 12 / 100;

  // At 0% the formula divides 0 by 0, so the loan is just split evenly.
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  return { emi, totalInterest, totalPayment };
}
