import { Router } from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { MCP_SECRET } from "../config.js";
import { buildMcp } from "../mcp.js";
import { asyncHandler } from "../middleware.js";

export const mcpRouter = Router();

mcpRouter.post("/mcp/:secret", asyncHandler(async (req, res) => {
  if (req.params.secret !== MCP_SECRET) return res.sendStatus(404);
  const server = buildMcp();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => { transport.close(); server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}));
mcpRouter.all("/mcp/:secret", (req, res) => res.sendStatus(405));
