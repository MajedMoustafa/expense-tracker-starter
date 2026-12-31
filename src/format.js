const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  // $12.50 keeps both digits, $12 has none, and a rounded -0 shows as $0.
  trailingZeroDisplay: "stripIfInteger",
  signDisplay: "negative",
});

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const formatCurrency = (amount) => currency.format(amount);

// The time keeps "YYYY-MM-DD" in local time; on its own it is parsed as UTC
// and can show the previous day.
export const formatDate = (date) => day.format(new Date(`${date}T00:00`));
