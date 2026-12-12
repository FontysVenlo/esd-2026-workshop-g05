import { useEffect, useState } from "react";
import type { Lookup, Result } from "./levels";

function label(lookup: Lookup) {
  if (lookup.what === "playlists") return "all playlists";
  if (lookup.what === "tracks") return `tracks of ${lookup.id}`;
  if (lookup.what === "artist") return `artist of ${lookup.id}`;
  return lookup.id ? `${lookup.what} ${lookup.id}` : lookup.what;
}

// runs the query with tracing on and shows the lookups one after another
export default function Lookups({ query }: { query: string }) {
  const [lookups, setLookups] = useState<Lookup[]>([]);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    fetch("/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-game-trace": "1" },
      body: JSON.stringify({ query }),
    })
      .then((res) => res.json())
      .then((result: Result) => setLookups(result.extensions?.lookups ?? []));
  }, [query]);

  useEffect(() => {
    if (shown >= lookups.length) return;
    const wait = setTimeout(() => setShown(shown + 1), 600);
    return () => clearTimeout(wait);
  }, [shown, lookups]);

  return (
    <div className="lookups">
      <p>
        <b>Lookups: {shown}</b>
      </p>
      <ol>
        {lookups.slice(0, shown).map((lookup, i) => {
          // the same lookup a second time
          const again = lookups.slice(0, i).some((l) => label(l) === label(lookup));
          return (
            <li key={i} className={again ? "again" : undefined}>
              {label(lookup)}
              {again && " (again!)"}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
