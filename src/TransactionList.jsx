import { useRef, useState } from 'react'
import { categories, categoryColors } from './categories'
import { formatCurrency, formatDate } from './format'

function TransactionList({ transactions, onDelete }) {
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const headingRef = useRef(null);

  let filteredTransactions = transactions;
  if (filterType !== "all") {
    filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
  }
  if (filterCategory !== "all") {
    filteredTransactions = filteredTransactions.filter(t => t.category === filterCategory);
  }

  const handleDeleteClick = (transaction, row) => {
    if (!window.confirm(`Delete "${transaction.description}"?`)) return;

    // The focused button disappears with its row, so keep keyboard users in place.
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    (neighbor?.querySelector("button") ?? headingRef.current).focus();
    onDelete(transaction.id);
  };

  return (
    <section className="transactions">
      <div className="transactions-header">
        <h2 ref={headingRef} tabIndex={-1}>Transactions</h2>
        <div className="filters">
          <select aria-label="Filter by type" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select aria-label="Filter by category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <p className="transactions-empty">
          {transactions.length === 0
            ? "Add your first transaction to start tracking."
            : "No transactions match these filters."}
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Date</th>
              <th className="amount">Amount</th>
              <td></td>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map(t => (
              <tr key={t.id}>
                <td>
                  <span className="transaction-name">{t.description}</span>
                  <span className="transaction-category">
                    <span className="swatch" style={{ background: categoryColors[t.category] }} />
                    {t.category}
                  </span>
                </td>
                <td className="date">{formatDate(t.date)}</td>
                <td className={t.type === "income" ? "amount amount-income" : "amount"}>
                  {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                </td>
                <td>
                  <button
                    type="button"
                    className="delete-btn"
                    aria-label={`Delete ${t.description}`}
                    title="Delete"
                    onClick={(e) => handleDeleteClick(t, e.currentTarget.closest("tr"))}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M3.5 5.5h13M8 5.5v-2h4v2M5.5 5.5l.7 11h7.6l.7-11M8.5 8.5v5M11.5 8.5v5" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default TransactionList
