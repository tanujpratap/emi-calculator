import { useMemo, useState } from 'react';
import { calculateEmi } from '../lib/emi.js';
import { validateLoanInput } from '../lib/validate.js';

const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);

const FIELDS = ['amount', 'rate', 'tenure'];

export default function EmiCalculator() {
  const [form, setForm] = useState({ amount: '', rate: '', tenure: '', tenureUnit: 'years' });
  // Errors appear only after a field is touched or a submit is attempted,
  // so the user isn't shouted at before they've typed anything.
  const [touched, setTouched] = useState({});

  const { errors, values } = useMemo(() => validateLoanInput(form), [form]);
  const result = useMemo(
    () => (values ? calculateEmi(values.principal, values.annualRate, values.months) : null),
    [values]
  );

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const touch = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const showError = (name) => touched[name] && errors[name];

  const onSubmit = (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
  };

  const reset = () => {
    setForm({ amount: '', rate: '', tenure: '', tenureUnit: 'years' });
    setTouched({});
  };

  return (
    <section className="card" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>

      <form onSubmit={onSubmit} noValidate>
        <Field
          label="Loan amount (₹)"
          name="amount"
          placeholder="e.g. 500000"
          value={form.amount}
          error={showError('amount')}
          onChange={update}
          onBlur={touch}
        />
        <Field
          label="Interest rate (% per year)"
          name="rate"
          placeholder="e.g. 8.5"
          value={form.rate}
          error={showError('rate')}
          onChange={update}
          onBlur={touch}
        />
        <Field
          label="Tenure"
          name="tenure"
          placeholder={form.tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
          value={form.tenure}
          error={showError('tenure')}
          onChange={update}
          onBlur={touch}
          addon={
            <select
              name="tenureUnit"
              aria-label="Tenure unit"
              value={form.tenureUnit}
              onChange={update}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          }
        />

        <div className="actions">
          <button type="submit">Calculate</button>
          <button type="button" className="secondary" onClick={reset}>
            Reset
          </button>
        </div>
      </form>

      <div className="results" aria-live="polite">
        {result ? (
          <dl>
            <div className="highlight">
              <dt>Monthly EMI</dt>
              <dd data-testid="emi">{formatINR(result.emi)}</dd>
            </div>
            <div>
              <dt>Total interest</dt>
              <dd data-testid="interest">{formatINR(result.totalInterest)}</dd>
            </div>
            <div>
              <dt>Total payment</dt>
              <dd data-testid="total">{formatINR(result.totalPayment)}</dd>
            </div>
            <div>
              <dt>Tenure</dt>
              <dd>{values.months} months</dd>
            </div>
          </dl>
        ) : (
          <p className="muted">Enter valid loan details to see your EMI.</p>
        )}
      </div>
    </section>
  );
}

function Field({ label, name, error, addon, ...inputProps }) {
  const errorId = `${name}-error`;
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="input-row">
        <input
          id={name}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {addon}
      </div>
      {error && (
        <p id={errorId} className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
