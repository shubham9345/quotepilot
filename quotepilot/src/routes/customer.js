import { Router } from "express";
import { getByToken, answerQuote } from "../db.js";
import { customerPage, messagePage } from "../views.js";
import { asyncHandler } from "../middleware.js";

export const customerRouter = Router();

customerRouter.get("/q/:token", asyncHandler(async (req, res) => {
  const q = await getByToken(req.params.token);
  if (!q || q.status === "draft") return res.status(404).send(messagePage("This quotation isn’t available", "Ask the sender for an updated link."));
  res.send(customerPage(q));
}));

customerRouter.post("/q/:token", asyncHandler(async (req, res) => {
  const { answer, version } = req.body;
  if (["accepted", "rejected"].includes(answer)) await answerQuote(req.params.token, answer, Number(version) || 0);
  res.redirect(303, `/q/${encodeURIComponent(req.params.token)}`);
}));
