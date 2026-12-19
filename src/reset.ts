import type { IncomingMessage, ServerResponse } from "node:http";
import { resetData } from "./store.ts";

// POST /game/reset puts the data back to the start, so level 6 begins with the same names for everyone
export function handleReset(req: IncomingMessage, res: ServerResponse): boolean {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname !== "/game/reset") return false;

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return true;
  }

  resetData();
  res.statusCode = 204;
  res.end();
  return true;
}
