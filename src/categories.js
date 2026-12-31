export const categories = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"];

// Tied to the category, so a color never changes meaning as data changes.
// The order (matching the list above) keeps neighboring blocks distinguishable
// for color-blind users, and all of them are light enough for dark labels.
export const categoryColors = {
  food: "#5b9bff",
  housing: "#ff7a50",
  utilities: "#1bb093",
  transport: "#e8ab10",
  entertainment: "#ee8cc4",
  salary: "#5aa843",
  other: "#a58ff7",
};
