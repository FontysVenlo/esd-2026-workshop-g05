import { useEffect, useState } from "react";
import { levels, type HexaPose, type Mood, type RestyPose, type Result } from "./levels";
import { useTyping } from "./useTyping";
import QueryEditor from "./QueryEditor";
import { useProblems } from "./useProblems";
import Lookups from "./Lookups";
import Checkpoint from "./Checkpoint";
import Measure from "./Measure";
import Arena from "./Arena";
import { reactTo } from "./reactions";
import Sources from "./Sources";
import Title from "./Title";
import { applyZoom, presenter, savedZoom } from "./presenter";
import { blip, isMuted, play, setMuted } from "./sounds";

const LEVEL_KEY = "graphql-workshop:level";
const STEP_KEY = "graphql-workshop:step";
const DONE_KEY = "graphql-workshop:level-done";
const POINTS_KEY = "graphql-workshop:points";
const HP_KEY = "graphql-workshop:hp";
const STARTED_KEY = "graphql-workshop:started";

function savedLevel() {
  const level = Number(localStorage.getItem(LEVEL_KEY));
  return level > 0 && level < levels.length ? level : 0;
}

function savedStep(level: number) {
  const step = Number(localStorage.getItem(STEP_KEY));
  return step > 0 && step < levels[level].steps.length ? step : 0;
}

export default function App() {
  const [levelNo, setLevelNo] = useState(savedLevel);
  const [step, setStep] = useState(() => savedStep(levelNo));
  const level = levels[levelNo];
  // level finished, waiting at the checkpoint
  const [levelDone, setLevelDone] = useState(() => localStorage.getItem(DONE_KEY) === "1");
  const [hexaSays, setHexaSays] = useState("");
  const [source, setSource] = useState<string | undefined>();
  const [speaker, setSpeaker] = useState<"hexa" | "resty">("hexa");
  const [mood, setMood] = useState<Mood>("explain");
  const [query, setQuery] = useState("{\n  playlists {\n    name\n  }\n}");
  const [variables, setVariables] = useState("{}");
  const [output, setOutput] = useState("");
  const [answered, setAnswered] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  // mistakes hexa already talked about in this task
  const [reacted, setReacted] = useState<string[]>([]);
  // quiz: points of this level (2 on the first try, 1 on the second), tries on this question
  const [points, setPoints] = useState(() => Number(localStorage.getItem(POINTS_KEY)) || 0);
  const [tries, setTries] = useState(0);
  const [showCards, setShowCards] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [started, setStarted] = useState(() => localStorage.getItem(STARTED_KEY) === "1");
  const [zoom, setZoom] = useState(savedZoom);
  useEffect(() => applyZoom(zoom), [zoom]);
  // showdown in level 4
  const [hexaPose, setHexaPose] = useState<HexaPose>("idle");
  const [restyPose, setRestyPose] = useState<RestyPose>("idle");
  const [hp, setHp] = useState(() => {
    const saved = localStorage.getItem(HP_KEY);
    return saved ? (JSON.parse(saved) as { hexa: number; resty: number }) : { hexa: 100, resty: 100 };
  });
  const [timesSaid, setTimesSaid] = useState(0);
  const typing = useTyping(hexaSays, timesSaid, () => blip(speaker));
  const [muted, setMutedState] = useState(isMuted);
  function toggleSound() {
    setMuted(!muted);
    setMutedState(!muted);
  }

  // hexa's line plus the page it comes from (if it explains something)
  function say(text: string, from?: string, who: "hexa" | "resty" = "hexa", face: Mood = "explain") {
    setHexaSays(text);
    setSource(from);
    setSpeaker(who);
    setMood(face);
    setTimesSaid((n) => n + 1);
  }
  const current = level.steps[step];
  // right after a task, the response stays on screen for one more step
  const afterTask = current.type !== "task" && level.steps[step - 1]?.type === "task";
  const problems = useProblems(query);

  // progress survives a reload
  useEffect(() => {
    localStorage.setItem(LEVEL_KEY, String(levelNo));
    localStorage.setItem(STEP_KEY, String(step));
    setAnswered(false);
    setHintsUsed(0);
    setReacted([]);
    if (!afterTask) setOutput("");
    setTries(0);
    if (step === 0) {
      setPoints(0);
      setHp({ hexa: 100, resty: 100 });
      // same names for everyone before the mutations
      if (level.reset) fetch("/game/reset", { method: "POST" });
    }
    if (current.type === "say") {
      say(current.text, current.source, current.who, current.mood);
      if (current.round) play("round-start");
      if (current.hexa === "handshake") play("friends");
      if (current.resty) setRestyPose(current.resty);
      if (current.hexa) setHexaPose(current.hexa);
    } else if (current.type === "question") {
      say(current.ask, undefined, "hexa", "think");
    } else if (current.type === "lookups") {
      say(current.text, current.source);
    } else if (current.type === "card") {
      say("Read card " + current.title.split(" ")[0] + ", then Next.");
    } else if (current.type === "quiz") {
      say(current.ask, undefined, "hexa", "think");
    } else if (current.type === "score") {
      say(scoreLine(), undefined, "hexa", scoreMood());
    } else {
      setQuery(current.start);
      setVariables(current.startVariables ?? "{}");
      say(current.ask, undefined, "hexa", "point");
    }
  }, [levelNo, step]);

  useEffect(() => localStorage.setItem(POINTS_KEY, String(points)), [points]);
  useEffect(() => localStorage.setItem(HP_KEY, JSON.stringify(hp)), [hp]);

  // the round we're in: the last round start up to this step
  const round = level.steps
    .slice(0, step + 1)
    .reverse()
    .find((s) => s.type === "say" && s.round);
  const roundName = round?.type === "say" ? round.round : undefined;

  const quizSteps = level.steps.filter((s) => s.type === "quiz");
  const maxPoints = quizSteps.length * 2;
  const hasCards = level.steps.some((s) => s.type === "card");

  function scoreLine() {
    const share = points / maxPoints;
    // the final quiz has no cards, everything was on the slides
    const where = hasCards ? "the cards" : "the slides";
    if (share === 1) return "Perfect score! Raise your hand when we ask who got them all.";
    if (share >= 0.8) return `Great job! You really know ${where}.`;
    if (share >= 0.5) return `Good! A few were tricky, ${where} have the details.`;
    return `Some of these were hard. Have another look at ${where}.`;
  }

  function scoreMood(): Mood {
    const share = points / maxPoints;
    return share >= 0.8 ? "cheer" : share >= 0.5 ? "thumbsup" : "explain";
  }

  // next step, or the first step of the next level
  function advance() {
    if (step < level.steps.length - 1) return setStep(step + 1);
    localStorage.setItem(DONE_KEY, "1");
    setLevelDone(true);
    play("level-complete");
  }

  // questions and tasks need an answer first, Next does nothing until then
  const needsAnswer =
    current.type === "task" || ((current.type === "question" || current.type === "quiz") && !answered);

  function onNext() {
    if (!typing.done) return typing.skip(); // first click finishes the line
    if (needsAnswer) return;
    play("ui-click");
    advance();
  }

  function onChoose(choice: number) {
    if (current.type !== "question") return;
    if (answered) return;
    if (choice !== current.answer) {
      play("wrong");
      return say(current.wrong, undefined, "hexa", "sad");
    }
    play("correct");
    setAnswered(true);
    say(current.right, current.source, "hexa", "thumbsup");
    if (current.show) {
      setQuery(current.show.query);
      setVariables(current.show.variables);
      send(current.show.query, current.show.variables);
    }
  }

  // quiz: explanation after every answer, one more try after a wrong one
  function onQuiz(choice: number) {
    if (current.type !== "quiz" || answered) return;
    const right = choice === current.answer;
    if (!level.showdown) play(right ? "correct" : "wrong");
    if (right) setPoints((p) => p + (tries === 0 ? 2 : 1));
    if (level.showdown) fight(right, current.winner);
    if (right || tries === 1) {
      setAnswered(true);
      const prefix = right ? "Right! " : `Not quite, it's "${current.choices[current.answer]}". `;
      return say(prefix + current.explain, current.source, "hexa", right ? "thumbsup" : "sad");
    }
    setTries(1);
    say("Hmm, not that one. " + current.explain + " Try again!", current.source, "hexa", "think");
  }

  // a right answer hits the one it proves wrong, a wrong one gets blocked
  function fight(right: boolean, winner?: "resty" | "draw") {
    if (!right) {
      play("block");
      setHexaPose("idle");
      return setRestyPose("block");
    }
    if (winner === "draw") return play("correct");
    if (winner === "resty") {
      play("correct");
      setRestyPose("proud");
      return setHp((h) => ({ ...h, hexa: Math.max(0, h.hexa - 25) }));
    }
    play(hp.resty <= 20 ? "ko" : "hit");
    setHexaPose("punch");
    setRestyPose("dizzy");
    setHp((h) => ({ ...h, resty: Math.max(0, h.resty - 20) }));
  }

  function onHint() {
    if (current.type !== "task" || hintsUsed >= current.hints.length) return;
    const hint = current.hints[hintsUsed];
    setHintsUsed(hintsUsed + 1);
    play("hint");
    say(hint.say, hint.source, "hexa", "think");
    if (hint.code) setQuery(hint.code);
  }

  // runs a query and shows the response, returns it for the checks
  async function send(text: string, vars: string): Promise<Result | null> {
    let parsed;
    try {
      parsed = vars.trim() ? JSON.parse(vars) : {};
    } catch (err) {
      setOutput("The variables are not valid JSON:\n" + err);
      return null;
    }
    setOutput("Loading...");
    try {
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text, variables: parsed }),
      });
      const result: Result = await res.json();
      setOutput(JSON.stringify(result, null, 2));
      return result;
    } catch (err) {
      setOutput("Could not reach the API. Is it running?\n\n" + err);
      return null;
    }
  }

  async function onRun() {
    const result = await send(query, variables);
    if (!result || current.type !== "task") return;
    if (current.check(result, query)) {
      play("correct");
      return advance();
    }
    play("wrong");
    const reaction = reactTo(result, reacted);
    if (!reaction) return say(current.wrong, undefined, "hexa", result.errors ? "shock" : "sad");
    setReacted([...reacted, reaction.kind]);
    say(reaction.say, reaction.source, "hexa", reaction.mood);
  }

  function onUnlock() {
    localStorage.removeItem(DONE_KEY);
    setLevelDone(false);
    setLevelNo(levelNo + 1);
    setStep(0);
  }

  // presenter only: behind time? jump straight to the result
  function onSkipToScore() {
    const score = level.steps.findIndex((s) => s.type === "score");
    if (score > step) setStep(score);
  }

  function zoomBy(delta: number) {
    const next = Math.min(2, Math.max(0.8, Math.round((zoom + delta) * 10) / 10));
    applyZoom(next, true);
    setZoom(next);
  }

  const menu = (
    <>
      <nav className="menu">
        {presenter && <span className="badge">Presenter</span>}
        <button onClick={() => zoomBy(-0.1)} aria-label="Smaller text">
          A−
        </button>
        <button onClick={() => zoomBy(0.1)} aria-label="Bigger text">
          A+
        </button>
        <button onClick={toggleSound} aria-label={muted ? "Sound on" : "Sound off"}>
          {muted ? "🔇" : "🔊"}
        </button>
        <button onClick={() => setShowSources(true)}>Sources</button>
      </nav>
      {showSources && <Sources onClose={() => setShowSources(false)} />}
    </>
  );

  if (!started) {
    return (
      <Title
        onStart={() => {
          localStorage.setItem(STARTED_KEY, "1");
          setStarted(true);
          play("ui-click");
        }}
      />
    );
  }

  if (levelDone) {
    return (
      <>
        {menu}
        <Checkpoint nextLevel={levelNo + 2} hasNext={levelNo < levels.length - 1} onUnlock={onUnlock} />
      </>
    );
  }

  // the scene: background, one character, the box at the bottom when someone talks.
  // everything you answer or type goes into a window on top of the scene
  const hasWindow =
    showCards ||
    (afterTask && output) ||
    current.type === "question" ||
    current.type === "quiz" ||
    current.type === "card" ||
    current.type === "score" ||
    current.type === "lookups" ||
    current.type === "task";

  return (
    <div className={level.showdown ? "scene arena-scene" : "scene"}>
      {menu}
      <h1 className="level-title">{level.title}</h1>

      {level.showdown ? (
        <Arena round={roundName} hexa={hexaPose} resty={restyPose} hexaHp={hp.hexa} restyHp={hp.resty} />
      ) : (
        // key: a new pose pops in instead of just switching
        <img
          key={speaker === "resty" ? "resty-" + restyPose : mood}
          className={speaker === "resty" ? "character resty" : "character"}
          src={speaker === "resty" ? `/assets/resty-${restyPose}.png` : `/assets/hexa-${mood}.png`}
          alt={speaker === "resty" ? "Resty" : "Hexa, " + mood}
        />
      )}

      {hasWindow && (
        <section className={hexaSays ? "window" : "window tall"}>
          {level.quiz && (
            <p className="quiz-bar">
              {hasCards && <button onClick={() => setShowCards(!showCards)}>📖 Cards</button>}{" "}
              {current.type === "quiz" && (
                <small>
                  Question {quizSteps.indexOf(current) + 1} of {quizSteps.length}
                </small>
              )}{" "}
              {/* only the final quiz, skipping in level 4 would skip the showdown */}
              {presenter && !level.showdown && current.type !== "score" && (
                <button onClick={onSkipToScore}>End quiz now</button>
              )}
            </p>
          )}

          {showCards && (
            <div className="cards">
              {level.steps.map((s, i) =>
                s.type === "card" ? (
                  <div key={i} className="card">
                    <b>{s.title}</b>
                    <p>{s.text}</p>
                  </div>
                ) : null,
              )}
            </div>
          )}

          {current.type === "question" && (
            <div className={current.code ? "question with-code" : "question"}>
              <h2>{current.ask}</h2>
              {current.code && <pre className="schema">{current.code}</pre>}
              {current.choices.map((choice, i) => (
                <button key={i} onClick={() => onChoose(i)} disabled={answered}>
                  {choice}
                </button>
              ))}
              {answered && current.show && <pre>{output}</pre>}
            </div>
          )}

          {current.type === "lookups" && <Lookups query={current.query} />}

          {current.type === "card" && (
            <div className="card">
              <h2>{current.title}</h2>
              <p>{current.text}</p>
              {current.measure && <Measure />}
              <p className="source">
                Source:{" "}
                <a href={current.source} target="_blank" rel="noreferrer">
                  {current.source.replace("https://", "")}
                </a>
              </p>
            </div>
          )}

          {current.type === "quiz" && (
            <div className="question">
              <h2>{current.ask}</h2>
              {current.code && <pre className="schema">{current.code}</pre>}
              {current.choices.map((choice, i) => (
                <button key={i} onClick={() => onQuiz(i)} disabled={answered}>
                  {choice}
                </button>
              ))}
            </div>
          )}

          {current.type === "score" && (
            <div className="score">
              <h2>
                {points} of {maxPoints} points
              </h2>
              <p>
                {quizSteps.length} questions, 2 points on the first try, 1 on the second.
              </p>
            </div>
          )}

          {current.type === "task" && (
            <>
              <h2>Write a query</h2>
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
              {level.variables && (
                <>
                  <p>Variables (JSON):</p>
                  <textarea
                    className="variables"
                    aria-label="Variables"
                    rows={4}
                    cols={40}
                    spellCheck={false}
                    value={variables}
                    onChange={(e) => setVariables(e.target.value)}
                  />
                </>
              )}
              <p>
                <button onClick={onRun}>Run</button> <small>(Ctrl + Enter)</small>
              </p>
              {output && <pre>{output}</pre>}
            </>
          )}

          {afterTask && output && (
            <>
              <h2>Result</h2>
              <pre>{output}</pre>
            </>
          )}
        </section>
      )}

      {hexaSays && (
        <div id="box">
          <span className="nameplate">{speaker.toUpperCase()}</span>
          <p>{typing.shown}</p>
          {source && typing.done && (
            <p className="source">
              Source:{" "}
              <a href={source} target="_blank" rel="noreferrer">
                {source.replace("https://", "")}
              </a>
            </p>
          )}
          <div className="box-buttons">
            {current.type === "task" && (
              <button onClick={onHint} disabled={hintsUsed >= current.hints.length}>
                Ask Hexa ({hintsUsed}/{current.hints.length})
              </button>
            )}
            {/* while the line is still typing, Next finishes it */}
            {(!typing.done || !needsAnswer) && <button onClick={onNext}>Next ▶</button>}
          </div>
        </div>
      )}
    </div>
  );
}
