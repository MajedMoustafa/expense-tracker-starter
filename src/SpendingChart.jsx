import { Pie, PieChart, Tooltip } from 'recharts'
import { categories } from './categories'

// Tied to the category, so a color never changes meaning as data changes.
// The order (matching categories.js) keeps neighboring slices distinguishable
// for color-blind users.
const categoryColors = {
  food: "#257de0",
  housing: "#f47230",
  utilities: "#00b894",
  transport: "#f2a600",
  entertainment: "#ee7fac",
  salary: "#008a17",
  other: "#6a4ce2",
};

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
    <div className="spending-chart">
      <h2>Spending by Category</h2>
      {data.length === 0 ? (
        <p className="chart-empty">No expenses yet.</p>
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
              stroke={data.length > 1 ? "#fff" : "none"}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Tooltip
              formatter={(value) => `$${value} (${formatPercent(value)})`}
              itemStyle={{ color: "#333" }}
            />
          </PieChart>
          <ul className="chart-legend">
            {data.map(d => (
              <li key={d.category}>
                <span className="legend-swatch" style={{ background: d.fill }} />
                <span className="legend-name">{d.category}</span>
                <span className="legend-value">${d.total}</span>
                <span className="legend-value legend-percent">{formatPercent(d.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default SpendingChart
