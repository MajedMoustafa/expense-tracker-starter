import { useState } from 'react'
import { categories, categoryColors } from './categories'
import { formatCurrency, formatPercent } from './format'

// Adding cents as decimals drifts (0.1 + 0.2 > 0.3), so totals are rounded.
const sumAmounts = (transactions) =>
  Math.round(transactions.reduce((sum, t) => sum + t.amount, 0) * 100) / 100;

function describe(income, spent) {
  if (income === 0 && spent === 0) {
    return ["Nothing to split yet", "Add your income, then your expenses, to see where it goes."];
  }
  if (income === 0) {
    return [`You've spent ${formatCurrency(spent)}`, "Add your income to see how much of it is left."];
  }
  if (spent > income) {
    return [
      `You're ${formatCurrency(spent - income)} over your ${formatCurrency(income)} income`,
      `You've spent ${formatCurrency(spent)}.`,
    ];
  }
  return [
    `${formatCurrency(income - spent)} of your ${formatCurrency(income)} income is left`,
    `You've spent ${formatCurrency(spent)}, or ${formatPercent(spent / income)} of it.`,
  ];
}

function IncomeSplit({ transactions }) {
  const [highlighted, setHighlighted] = useState(null);

  const expenses = transactions.filter(t => t.type === "expense");
  const income = sumAmounts(transactions.filter(t => t.type === "income"));
  const spent = sumAmounts(expenses);
  const left = Math.max(0, income - spent);

  const spending = categories
    .map(category => ({ category, total: sumAmounts(expenses.filter(t => t.category === category)) }))
    .filter(d => d.total > 0);

  // The bar is the whole income, or everything spent once that is more.
  const whole = Math.max(income, spent);
  const incomeEnd = (income / whole) * 100;
  const [headline, detail] = describe(income, spent);

  // Deleting a category's last transaction removes its block without a mouseleave.
  const active = spending.some(d => d.category === highlighted) ? highlighted : null;
  const blockClass = (category) =>
    active && active !== category ? "split-block is-dimmed" : "split-block";

  return (
    <section className="split" aria-label="Where your income goes">
      <p className="split-headline">{headline}</p>
      <p className="split-detail">{detail}</p>

      {/* Decorative for screen readers: the text and list carry the same numbers. */}
      <div className="split-chart" aria-hidden="true">
        <div className="split-bar">
          {left > 0 && (
            <div className={`${blockClass(null)} split-left`} style={{ flexGrow: (left / whole) * 100 }}>
              <span className="split-label">Left<b>{formatCurrency(left)}</b></span>
            </div>
          )}
          {spending.map(({ category, total }) => (
            <div
              key={category}
              className={blockClass(category)}
              style={{ flexGrow: (total / whole) * 100, background: categoryColors[category] }}
              onMouseEnter={() => setHighlighted(category)}
              onMouseLeave={() => setHighlighted(null)}
            >
              <span className="split-label">{category}<b>{formatCurrency(total)}</b></span>
            </div>
          ))}
        </div>
        {income > 0 && spent > income && (
          <div className="split-limit" style={{ left: `${incomeEnd}%` }}>
            <span className={incomeEnd > 50 ? "is-before" : undefined}>Income ends here</span>
          </div>
        )}
      </div>

      {spending.length > 0 && (
        <ul className="split-list">
          {spending.map(({ category, total }) => (
            <li
              key={category}
              onMouseEnter={() => setHighlighted(category)}
              onMouseLeave={() => setHighlighted(null)}
            >
              <span className="swatch" style={{ background: categoryColors[category] }} />
              <span className="split-category">{category}</span>
              <span className="split-amount">{formatCurrency(total)}</span>
              {income > 0 && (
                <span className="split-share">{formatPercent(total / income)} of income</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default IncomeSplit
