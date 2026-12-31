import { GuillocheBand, GuillocheRosette } from './Guilloche'
import { formatCurrency } from './format'

// Adding cents as decimals drifts (0.1 + 0.2 > 0.3), so totals are rounded.
const roundToCents = (amount) => Math.round(amount * 100) / 100;

function describeSpending(totalIncome, totalExpenses) {
  if (totalIncome <= 0) return "Add income to see how much of it you've spent.";
  if (totalExpenses > totalIncome) {
    return `You've spent ${formatCurrency(totalExpenses - totalIncome)} more than your income.`;
  }
  return `You've spent ${Math.round((totalExpenses / totalIncome) * 100)}% of your income.`;
}

function Summary({ transactions }) {
  const totalIncome = roundToCents(transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0));

  const totalExpenses = roundToCents(transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0));

  const balance = totalIncome - totalExpenses;

  const percentLeft = totalIncome > 0
    ? Math.min(100, Math.max(0, (balance / totalIncome) * 100))
    : 0;

  return (
    <section className="note" aria-label="Summary">
      <div className="note-top">
        <GuillocheRosette className="note-rosette" />
        <dl className="note-figures">
          <div className="note-balance">
            <dt>Balance</dt>
            <dd>{formatCurrency(balance)}</dd>
          </div>
          <div>
            <dt>Income</dt>
            <dd>{formatCurrency(totalIncome)}</dd>
          </div>
          <div>
            <dt>Expenses</dt>
            <dd>{formatCurrency(totalExpenses)}</dd>
          </div>
        </dl>
      </div>

      {/* Full width is the income; the inked part is what's left of it. */}
      <div className="note-gauge">
        <GuillocheBand className="note-band" />
        <div className="note-left" style={{ clipPath: `inset(0 ${100 - percentLeft}% 0 0)` }}>
          <GuillocheBand className="note-band" />
        </div>
      </div>
      <p className="note-status">{describeSpending(totalIncome, totalExpenses)}</p>
    </section>
  );
}

export default Summary
