import { Pie, PieChart, Tooltip } from 'recharts'
import { categories, categoryColors } from './categories'
import { formatCurrency } from './format'

function SpendingChart({ transactions }) {
  const expenses = transactions.filter(t => t.type === "expense");

  const data = categories
    .map(category => ({
      category,
      total: expenses
        .filter(t => t.category === category)
        .reduce((sum, t) => sum + t.amount, 0),
      fill: categoryColors[category],
    }))
    .filter(d => d.total > 0);

  const totalSpending = data.reduce((sum, d) => sum + d.total, 0);

  const formatPercent = (value) => {
    const percent = Math.round((value / totalSpending) * 100);
    return `${percent < 1 ? "<1" : percent}%`;
  };

  return (
    <section className="spending-chart">
      <h2>Spending by category</h2>
      {data.length === 0 ? (
        <p className="chart-empty">Add an expense to see where your money goes.</p>
      ) : (
        <div className="chart-body">
          <PieChart
            responsive
            style={{ width: 220, height: 220 }}
            title="Spending by category"
          >
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke={data.length > 1 ? "var(--page)" : "none"}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Tooltip
              formatter={(value) => `${formatCurrency(value)} (${formatPercent(value)})`}
              separator=" "
              contentStyle={{ border: "none", borderRadius: 6, padding: "6px 12px", background: "var(--ink)" }}
              itemStyle={{ color: "#fff", textTransform: "capitalize" }}
            />
          </PieChart>
          <ul className="chart-legend">
            {data.map(d => (
              <li key={d.category}>
                <span className="swatch" style={{ background: d.fill }} />
                <span className="legend-name">{d.category}</span>
                <span className="legend-value">{formatCurrency(d.total)}</span>
                <span className="legend-value legend-percent">{formatPercent(d.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default SpendingChart
