import { money, totals, customerLink } from "./quotes.js";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const badge = s => `<span class="status ${s}">${s}</span>`;

export const layout = (title, body) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>
body{margin:0;background:#dfe5ee;color:#17233c;font:16px/1.5 "Segoe UI",system-ui,sans-serif}
main{max-width:760px;margin:24px auto;background:#fff;padding:32px 24px;border-top:10px solid #1f3f8f}
h1{font-family:Georgia,serif;margin:0 0 4px}a{color:#1f3f8f}
.wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;margin:20px 0}
td,th{padding:9px 4px;border-bottom:1px solid #c9d2e3;text-align:left}.n{text-align:right;font-variant-numeric:tabular-nums}
input,textarea{font:inherit;width:100%;box-sizing:border-box;padding:7px;border:1px solid #9aa8c4}
button{font:inherit;padding:10px 20px;margin:8px 8px 0 0;border:2px solid #1f3f8f;background:#1f3f8f;color:#fff;cursor:pointer}
button.alt{background:#fff;color:#1f3f8f}.total{font-size:1.6rem;text-align:right}
.status{display:inline-block;border:2px solid;padding:0 8px;text-transform:capitalize}
.accepted{color:#17713d}.rejected{color:#a82b2b}.pending{color:#8a5a00}
@media print{
  body{background:#fff}
  main{margin:0;max-width:none;padding:0;border:0}
  .noprint{display:none}
}
</style><main>${body}</main>`;

const totalBlock = q => {
  const t = totals(q);
  return `<p class="n">Subtotal ${money(t.sub)}<br>Tax (${Number(q.tax)}%) ${money(t.tax)}</p><p class="total">Total ${money(t.total)}</p>`;
};

export const messagePage = (title, text) => layout(title, `<h1>${esc(title)}</h1><p>${esc(text)}</p>`);

export const customerPage = q => layout(q.title, `<h1>${esc(q.title)}</h1><p>Prepared for ${esc(q.customer)}. Quotation #${q.id} ${badge(q.status)}</p>
<div class="wrap"><table><tr><th>Item</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr>
${q.items.map(i => `<tr><td>${esc(i.description)}</td><td class="n">${i.qty}</td><td class="n">${money(i.rate)}</td><td class="n">${money(i.qty * i.rate)}</td></tr>`).join("")}</table></div>
${totalBlock(q)}<p style="white-space:pre-wrap">${esc(q.notes)}</p>
${q.status === "pending" ? `<form method="post"><input type="hidden" name="version" value="${q.version}">
<button name="answer" value="accepted">Accept quotation</button><button class="alt" name="answer" value="rejected">Reject quotation</button></form>` : ""}
${q.status === "accepted" ? `<button class="noprint" onclick="window.print()">Download PDF</button>` : ""}`);

export const dashboardPage = quotes => {
  const count = s => quotes.filter(q => q.status === s).length;
  const rows = quotes.map(q => `<tr><td><a href="/edit/${q.id}">${esc(q.title)}</a><br>${esc(q.customer)}</td><td class="n">${money(totals(q).total)}</td><td>${badge(q.status)}</td></tr>`).join("");
  return layout("QuotePilot", `<h1>QuotePilot</h1><p>${count("draft")} draft, ${count("pending")} pending, ${count("accepted")} accepted, ${count("rejected")} rejected</p>
<div class="wrap"><table>${rows || "<tr><td>No quotations yet. Ask Claude to create one.</td></tr>"}</table></div>`);
};

const itemRow = (i = {}) => `<tr><td><input name="d" value="${esc(i.description)}" aria-label="Item"></td><td><input name="q" type="number" step="any" min="0" value="${i.qty ?? ""}" aria-label="Quantity"></td><td><input name="r" type="number" step="any" min="0" value="${i.rate ?? ""}" aria-label="Rate"></td></tr>`;

export const editPage = q => layout(q.title, `<p><a href="/">All quotations</a></p><h1>Quotation #${q.id}</h1>${badge(q.status)}
<form method="post"><fieldset ${q.status === "accepted" ? "disabled" : ""} style="border:0;padding:0">
<p>Customer<input name="customer" required value="${esc(q.customer)}"></p><p>Title<input name="title" required value="${esc(q.title)}"></p>
<div class="wrap"><table><tr><th>Item (clear to remove)</th><th>Qty</th><th>Rate (₹)</th></tr>${q.items.map(i => itemRow(i)).join("")}${itemRow()}${itemRow()}</table></div>
<p>Tax %<input name="tax" type="number" step="any" min="0" max="100" value="${Number(q.tax)}"></p><p>Notes<textarea name="notes" rows="4">${esc(q.notes)}</textarea></p>
<button class="alt" name="action" value="save">Save draft</button><button name="action" value="publish">Save and publish</button></fieldset></form>
${totalBlock(q)}${q.status === "draft" ? "" : `<p>Customer link: <a href="${customerLink(q)}">${customerLink(q)}</a></p>`}`);
