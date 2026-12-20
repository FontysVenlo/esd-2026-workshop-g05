import { useState } from "react";
import { holes, strokes } from "./golfHoles";
import type { Result } from "./levels";
import QueryEditor from "./QueryEditor";

const BEST_KEY = "graphql-workshop:golf";

// same data, no matter in which order the fields come back
function sameData(a: unknown, b: unknown): boolean {
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, v]) => [key, sorted(v)]),
    );
  }
  return value;
}

function bestScores(): Record<string, number> {
  return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}");
}

export default function Golf({ upTo }: { upTo: number }) {
  const open = holes.filter((h) => h.level <= upTo);
  const [index, setIndex] = useState(open.length - 1);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [best, setBest] = useState(bestScores);
  const hole = open[index];
  const par = strokes(hole.solution);

  async function onRun() {
    let result: Result;
    try {
      // the targets use the start names, a rename from a bonus task would change them
      await fetch("/game/reset", { method: "POST" });
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      result = await res.json();
    } catch (err) {
      return setMessage("Could not reach the API. Is it running?");
    }
    if (result.errors) return setMessage("Error: " + result.errors[0].message);
    if (!sameData(result.data, hole.target))
      return setMessage("That's a different response. Compare it with the target.");

    const score = strokes(query);
    const record = best[hole.title];
    if (record === undefined || score < record) {
      const next = { ...best, [hole.title]: score };
      setBest(next);
      localStorage.setItem(BEST_KEY, JSON.stringify(next));
    }
    setMessage(
      score <= par
        ? `${score} characters. Made par! ⛳`
        : `${score} characters. It works! Par is ${par}, can you make it shorter?`,
    );
  }

  return (
    <div className="golf">
      <h2>Query golf</h2>
      <p>
        <small>Write the shortest query that returns exactly this. Spaces and line breaks don't count.</small>
      </p>
      <p>
        {open.map((h, i) => (
          <button key={h.title} onClick={() => (setIndex(i), setMessage(""))} disabled={i === index}>
            {h.title}
          </button>
        ))}
      </p>
      <p>
        <b>{hole.title}</b> · par {par}
        {best[hole.title] !== undefined && ` · your best: ${best[hole.title]}`}
      </p>
      <pre>{JSON.stringify({ data: hole.target }, null, 2)}</pre>
      <QueryEditor value={query} onChange={setQuery} onRun={onRun} />
      <p>
        <button onClick={onRun}>Run</button> {query && <small>{strokes(query)} characters</small>}
      </p>
      {message && <p>{message}</p>}
      <p>
        <small>
          Source:{" "}
          <a href={hole.source} target="_blank" rel="noreferrer">
            {hole.source.replace("https://", "")}
          </a>
        </small>
      </p>
    </div>
  );
}
