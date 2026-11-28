import { useEffect, useState } from "react";

export type Problem = { kind: "syntax" | "schema"; message: string; line: number | null };

// while typing, ask the api what's wrong with the query (it doesn't run it)
export function useProblems(query: string) {
  const [problems, setProblems] = useState<Problem[] | null>(null);

  useEffect(() => {
    let stale = false;
    const wait = setTimeout(() => {
      fetch("/game/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })
        .then((res) => res.json())
        .then((json) => {
          if (!stale) setProblems(json.problems ?? null);
        })
        .catch(() => {
          if (!stale) setProblems(null);
        });
    }, 300);
    return () => {
      stale = true;
      clearTimeout(wait);
    };
  }, [query]);

  return problems;
}
