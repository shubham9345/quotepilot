import express from "express";
import { PORT, BASE_URL } from "./src/config.js";
import { initDb } from "./src/db.js";
import { errorHandler } from "./src/middleware.js";
import { mcpRouter } from "./src/routes/mcp.js";
import { customerRouter } from "./src/routes/customer.js";
import { dashboardRouter } from "./src/routes/dashboard.js";

await initDb();

const app = express();
app.use(express.json({ limit: "200kb" }), express.urlencoded({ extended: false }));
// Order matters: the dashboard router requires login, so public routes come first.
app.use(mcpRouter, customerRouter, dashboardRouter);
app.use(errorHandler);
app.listen(PORT, () => console.log(`QuotePilot running at ${BASE_URL}`));
