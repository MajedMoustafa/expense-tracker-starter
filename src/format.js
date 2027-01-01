const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  // $12.50 keeps both digits, $12 has none, and a rounded -0 shows as $0.
  trailingZeroDisplay: "stripIfInteger",
  signDisplay: "negative",
});

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const formatCurrency = (amount) => currency.format(amount);

export const formatPercent = (share) => {
  const percent = Math.round(share * 100);
  if (share > 0 && percent < 1) return "<1%";
  if (share < 1 && percent === 100) return ">99%";
  return `${percent}%`;
};

// Local date as "YYYY-MM-DD"; toISOString() would give the UTC day instead.
export const toDateString = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

// The time keeps "YYYY-MM-DD" in local time; on its own it is parsed as UTC
// and can show the previous day.
export const formatDate = (date) => day.format(new Date(`${date}T00:00`));
