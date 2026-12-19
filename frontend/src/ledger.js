import {
  Utensils,
  Car,
  House,
  ShoppingBag,
  HeartPulse,
  BriefcaseBusiness,
  Shapes,
} from "lucide-react";
export const categories = {
  Food: [Utensils, "#ee9554"],
  Transport: [Car, "#6685da"],
  Housing: [House, "#128879"],
  Shopping: [ShoppingBag, "#9974cf"],
  Health: [HeartPulse, "#d7597f"],
  Salary: [BriefcaseBusiness, "#149261"],
  Other: [Shapes, "#728299"],
};
export const money = (paise) =>
  (paise / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 ? 2 : 0,
  });
export const day = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function normalize(row) {
  return {
    ...row,
    date: row.date || day(new Date(row.createdAt)),
    category: row.category || "Other",
    paise: Math.round(row.amount * 100),
  };
}
export function summarize(rows) {
  const totals = { income: 0, expense: 0, groups: {} };
  for (const row of rows) {
    totals[row.type] += row.paise;
    if (row.type === "expense")
      totals.groups[row.category] =
        (totals.groups[row.category] || 0) + row.paise;
  }
  return totals;
}
