import { BASE_URL } from "./config.js";

const round = n => Math.round(n * 100) / 100;
export const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
export const customerLink = q => `${BASE_URL}/q/${q.token}`;

export function totals(q) {
  const sub = round(q.items.reduce((s, i) => s + round(i.qty * i.rate), 0));
  const tax = round(sub * Number(q.tax) / 100);
  return { sub, tax, total: round(sub + tax) };
}

export const summary = q => ({
  id: q.id, customer: q.customer, title: q.title, status: q.status, items: q.items,
  tax_percent: Number(q.tax), notes: q.notes, ...totals(q),
  edit_url: `${BASE_URL}/edit/${q.id}`,
  customer_url: q.status === "draft" ? "Available after publishing" : customerLink(q)
});
