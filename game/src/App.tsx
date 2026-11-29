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
  const [source, setSource] = useState<string | undefined>();
  const [query, setQuery] = useState("{\n  playlists {\n    name\n  }\n}");
  const [output, setOutput] = useState("");
  const [answered, setAnswered] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const typing = useTyping(hexaSays);

  // hexa's line plus the page it comes from (if it explains something)
  function say(text: string, from?: string) {
    setHexaSays(text);
    setSource(from);
  }
  const current = level.steps[step];
  const problems = useProblems(query);

  // progress survives a reload
  useEffect(() => {
    localStorage.setItem(STEP_KEY, String(step));
    setAnswered(false);
    setHintsUsed(0);
    if (current.type === "say") {
      say(current.text, current.source);
    } else if (current.type === "question") {
      say(current.ask);
    } else {
      setQuery(current.start);
      say("Your turn!");
    }
  }, [step]);

  function onNext() {
    if (!typing.done) return typing.skip(); // first click finishes the line
    // questions and tasks need an answer first
    if (current.type === "task" || (current.type === "question" && !answered)) return;
    if (step < level.steps.length - 1) setStep(step + 1);
  }

  function onChoose(choice: number) {
    if (current.type !== "question") return;
    if (answered) return;
    if (choice !== current.answer) return say(current.wrong);
    setAnswered(true);
    say(current.right, current.source);
  }

  function onHint() {
    if (current.type !== "task" || hintsUsed >= current.hints.length) return;
    const hint = current.hints[hintsUsed];
    setHintsUsed(hintsUsed + 1);
    say(hint.say, hint.source);
    if (hint.code) setQuery(hint.code);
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
    else say(current.wrong);
  }

  return (
    <>
      <h1>{level.title}</h1>

      {current.type === "question" && (
        <div className="question">
          <p>
            <b>{current.ask}</b>
          </p>
          {current.code && <pre className="schema">{current.code}</pre>}
          {current.choices.map((choice, i) => (
            <button key={i} onClick={() => onChoose(i)}>
              {choice}
            </button>
          ))}
        </div>
      )}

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
        {source && typing.done && (
          <p className="source">
            Source:{" "}
            <a href={source} target="_blank" rel="noreferrer">
              {source.replace("https://", "")}
            </a>
          </p>
        )}
        <button onClick={onNext}>Next</button>{" "}
        {current.type === "task" && (
          <button onClick={onHint} disabled={hintsUsed >= current.hints.length}>
            Ask Hexa ({hintsUsed}/{current.hints.length})
          </button>
        )}
      </div>
    </>
  );
}
