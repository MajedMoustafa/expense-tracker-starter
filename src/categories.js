export const categories = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"];

// Tied to the category, so a color never changes meaning as data changes.
// The order (matching the list above) keeps neighboring chart slices
// distinguishable for color-blind users.
export const categoryColors = {
  food: "#257de0",
  housing: "#f47230",
  utilities: "#00b894",
  transport: "#f2a600",
  entertainment: "#ee7fac",
  salary: "#008a17",
  other: "#6a4ce2",
};
