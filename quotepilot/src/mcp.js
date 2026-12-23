import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createQuote, listQuotes, updateQuote } from "./db.js";
import { summary } from "./quotes.js";

const item = z.object({
  description: z.string().min(1), qty: z.number().positive(),
  rate: z.number().nonnegative().describe("Price per unit in INR, before tax")
});
const fields = {
  customer: z.string().min(1), title: z.string().min(1), items: z.array(item).min(1),
  tax_percent: z.number().min(0).max(100).describe("GST percent. Ask the user if unsure."),
  notes: z.string().describe("Terms, timeline, validity")
};
const reply = data => ({ content: [{ type: "text", text: JSON.stringify(data) }] });
const fail = text => ({ isError: true, content: [{ type: "text", text }] });

export function buildMcp() {
  const server = new McpServer({ name: "quotepilot", version: "1.0.0" });

  server.registerTool("create_quote", {
    description: "Create a draft quotation. If the user gives a total budget, confirm whether it includes tax, and make line items add up to it.",
    inputSchema: fields
  }, async a => reply(summary(await createQuote({ ...a, tax: a.tax_percent }))));

  server.registerTool("list_quotes", {
    description: "List quotations with status and totals", inputSchema: {}
  }, async () => reply((await listQuotes()).slice(0, 50).map(summary)));

  server.registerTool("update_quote", {
    description: "Replace a quotation's contents. Call list_quotes first and send the FULL item list. It returns to draft. Accepted quotes are locked.",
    inputSchema: { id: z.number().int(), ...fields }
  }, async a => {
    const q = await updateQuote(a.id, { ...a, tax: a.tax_percent });
    return q ? reply(summary(q)) : fail("Quote not found, or already accepted.");
  });

  return server;
}
