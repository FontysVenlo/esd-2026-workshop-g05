import { useState } from "react";
import { bonuses } from "./bonuses";
import type { Result } from "./levels";
import QueryEditor from "./QueryEditor";

const SOLVED_KEY = "graphql-workshop:bonus";

function solvedLevels(): number[] {
  return JSON.parse(localStorage.getItem(SOLVED_KEY) ?? "[]");
}

// the bonus task of a finished level, shown on the checkpoint screen
export default function Bonus({ level }: { level: number }) {
  const bonus = bonuses[level];
  const [query, setQuery] = useState(bonus?.start ?? "");
  const [variables, setVariables] = useState(bonus?.variables ?? "{}");
  const [output, setOutput] = useState("");
  const [solved, setSolved] = useState(() => solvedLevels().includes(level));
  const [tries, setTries] = useState(0);

  if (!bonus) return null;

  async function onRun() {
    let vars;
    try {
      vars = JSON.parse(variables || "{}");
    } catch (err) {
      return setOutput("The variables are not valid JSON:\n" + err);
    }
    let result: Result;
    try {
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: vars }),
      });
      result = await res.json();
    } catch (err) {
      return setOutput("Could not reach the API. Is it running?\n\n" + err);
    }
    setOutput(JSON.stringify(result, null, 2));
    setTries(tries + 1);
    if (bonus.check(result, query)) {
      setSolved(true);
      localStorage.setItem(SOLVED_KEY, JSON.stringify([...new Set([...solvedLevels(), level])]));
    }
  }

  return (
    <div className="bonus">
      <h2>Bonus task {solved && "⭐"}</h2>
      <p>{bonus.ask}</p>
      <QueryEditor value={query} onChange={setQuery} onRun={onRun} />
      {bonus.variables && (
        <textarea
          className="variables"
          aria-label="Bonus variables"
          rows={4}
          cols={40}
          spellCheck={false}
          value={variables}
          onChange={(e) => setVariables(e.target.value)}
        />
      )}
      <p>
        <button onClick={onRun}>Run</button>
      </p>
      {solved ? (
        <p className="done">
          <b>HEXA:</b> {bonus.done}{" "}
          <a href={bonus.source} target="_blank" rel="noreferrer">
            {bonus.source.replace("https://", "")}
          </a>
        </p>
      ) : (
        tries > 0 && <p>Not quite yet. Look at the result and try again.</p>
      )}
      {output && <pre>{output}</pre>}
    </div>
  );
}
