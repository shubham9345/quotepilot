import { Router } from "express";
import { listQuotes, getById, updateQuote, publishQuote } from "../db.js";
import { dashboardPage, editPage, messagePage } from "../views.js";
import { asyncHandler, requireLogin } from "../middleware.js";

export const dashboardRouter = Router();
dashboardRouter.use(requireLogin);

const toId = v => parseInt(v, 10) || 0;

function parseForm(b) {
  const [d, qty, rate] = [b.d, b.q, b.r].map(v => [].concat(v ?? []));
  const items = d.map((x, n) => ({ description: x.trim(), qty: Number(qty[n]), rate: Number(rate[n]) })).filter(i => i.description);
  const tax = Number(b.tax);
  const valid = items.length && items.every(i => i.qty > 0 && i.rate >= 0) && tax >= 0 && tax <= 100;
  return valid ? { customer: b.customer, title: b.title, items, tax, notes: b.notes || "" } : null;
}

dashboardRouter.get("/", asyncHandler(async (req, res) => res.send(dashboardPage(await listQuotes()))));

dashboardRouter.get("/edit/:id", asyncHandler(async (req, res) => {
  const q = await getById(toId(req.params.id));
  if (!q) return res.sendStatus(404);
  res.send(editPage(q));
}));

dashboardRouter.post("/edit/:id", asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const data = parseForm(req.body);
  if (!data) return res.status(400).send(messagePage("Check the items", "Each item needs a quantity above 0 and a rate. Tax must be 0 to 100. Go back to fix it."));
  const saved = await updateQuote(id, data);
  if (saved && req.body.action === "publish") await publishQuote(id);
  res.redirect(303, `/edit/${id}`);
}));
