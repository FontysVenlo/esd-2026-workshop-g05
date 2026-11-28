import type { IncomingMessage, ServerResponse } from "node:http";
import { GraphQLError, parse, validate, type GraphQLSchema } from "graphql";

type Problem = { kind: "syntax" | "schema"; message: string; line: number | null };

function toProblem(error: GraphQLError, kind: Problem["kind"]): Problem {
  return { kind, message: error.message, line: error.locations?.[0]?.line ?? null };
}

// parse and validate only, nothing gets executed
export function analyzeQuery(schema: GraphQLSchema, query: string): Problem[] {
  try {
    return validate(schema, parse(query)).map((error) => toProblem(error, "schema"));
  } catch (error) {
    if (error instanceof GraphQLError) return [toProblem(error, "syntax")];
    throw error;
  }
}

// POST /game/analyze { "query": "..." } -> { "problems": [...] }
// return false for other paths bc then REST or GraphQL Yoga can handle them
export function handleAnalyze(req: IncomingMessage, res: ServerResponse, schema: GraphQLSchema): boolean {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname !== "/game/analyze") return false;

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return true;
  }

  let body = "";
  req.setEncoding("utf8");
  req.on("data", (chunk: string) => {
    body += chunk;
    if (body.length > 50_000) req.destroy(); // a query is never that big
  });
  req.on("end", () => {
    let query: unknown;
    try {
      query = JSON.parse(body).query;
    } catch {
      query = undefined;
    }
    if (typeof query !== "string") {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Send JSON like { "query": "..." }' }));
      return;
    }
    res.end(JSON.stringify({ problems: analyzeQuery(schema, query) }));
  });
  return true;
}
