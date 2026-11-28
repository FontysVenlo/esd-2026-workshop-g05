import { useEffect, useState } from "react";
import { levels, type Result } from "./levels";
import { useTyping } from "./useTyping";
import QueryEditor from "./QueryEditor";
import { useProblems } from "./useProblems";

const level = levels[0];
const STEP_KEY = "graphql-workshop:step";

function savedStep() {
  const step = Number(localStorage.getItem(STEP_KEY));
  return step > 0 && step < level.steps.length ? step : 0;
}

export default function App() {
  const [step, setStep] = useState(savedStep);
  const [hexaSays, setHexaSays] = useState("");
  const [query, setQuery] = useState("{\n  playlists {\n    name\n  }\n}");
  const [output, setOutput] = useState("");
  const typing = useTyping(hexaSays);
  const current = level.steps[step];
  const problems = useProblems(query);

  // progress survives a reload
  useEffect(() => {
    localStorage.setItem(STEP_KEY, String(step));
    if (current.type === "say") {
      setHexaSays(current.text);
    } else {
      setQuery(current.start);
      setHexaSays("Your turn!");
    }
  }, [step]);

  function onNext() {
    if (!typing.done) return typing.skip(); // first click finishes the line
    if (current.type === "task") return; // tasks are solved with Run
    if (step < level.steps.length - 1) setStep(step + 1);
  }

  async function onRun() {
    setOutput("Loading...");
    let result: Result;
    try {
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      result = await res.json();
    } catch (err) {
      setOutput("Could not reach the API. Is it running?\n\n" + err);
      return;
    }
    setOutput(JSON.stringify(result, null, 2));

    if (current.type !== "task") return;
    if (current.check(result)) setStep(step + 1);
    else setHexaSays(current.wrong);
  }

  return (
    <>
      <h1>{level.title}</h1>

      <p>Write a query:</p>
      <QueryEditor
        value={query}
        onChange={setQuery}
        onRun={onRun}
        badLines={problems?.flatMap((p) => (p.line ? [p.line] : [])) ?? []}
      />
      <ul className="problems">
        {problems?.length === 0 && <li className="ok">Looks good</li>}
        {problems?.map((p, i) => (
          <li key={i}>
            {p.kind === "syntax" ? "Syntax" : "Schema"}
            {p.line ? `, line ${p.line}` : ""}: {p.message}
          </li>
        ))}
      </ul>
      <p>
        <button onClick={onRun}>Run</button> <small>(Ctrl + Enter)</small>
      </p>

      <h2>Result</h2>
      <pre>{output}</pre>

      <div id="box">
        <img id="hexa" src="/hexa.png" alt="Hexa" width={64} height={64} />
        <p>
          <b>HEXA:</b> {typing.shown}
        </p>
        <button onClick={onNext}>Next</button>
      </div>
    </>
  );
}
