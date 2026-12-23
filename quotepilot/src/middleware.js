import { ADMIN_USER, ADMIN_PASS } from "./config.js";

export const asyncHandler = fn => (req, res, next) => fn(req, res, next).catch(next);

export function requireLogin(req, res, next) {
  const expected = "Basic " + Buffer.from(`${ADMIN_USER}:${ADMIN_PASS}`).toString("base64");
  if (req.headers.authorization !== expected) return res.set("WWW-Authenticate", 'Basic realm="QuotePilot"').sendStatus(401);
  if (req.method === "POST" && req.headers["sec-fetch-site"] === "cross-site") return res.sendStatus(403);
  next();
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (!res.headersSent) res.status(500).send("Something went wrong. Try again.");
}
