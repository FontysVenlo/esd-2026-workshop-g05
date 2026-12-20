import { useState } from "react";
import { training, type TrainingQuestion } from "./trainingQuestions";

// endless short questions from the topics you already played, with a streak counter
type Shown = { question: TrainingQuestion; order: number[] };

function shuffle(n: number) {
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function pick(upTo: number, last?: TrainingQuestion): Shown {
  const pool = training.filter((q) => q.level <= upTo && q !== last);
  const question = pool[Math.floor(Math.random() * pool.length)];
  return { question, order: shuffle(question.choices.length) };
}

export default function Training({ upTo }: { upTo: number }) {
  const [shown, setShown] = useState(() => pick(upTo));
  const [chosen, setChosen] = useState<number>();
  const [streak, setStreak] = useState(0);
  const { question, order } = shown;
  const right = chosen === question.answer;

  function onChoose(choice: number) {
    if (chosen !== undefined) return;
    setChosen(choice);
    setStreak(choice === question.answer ? streak + 1 : 0);
  }

  function onNext() {
    setShown(pick(upTo, question));
    setChosen(undefined);
  }

  return (
    <div className="training">
      <h2>Hexa's training room</h2>
      <p>
        <small>
          Streak: {streak}
          {streak > 0 && streak % 5 === 0 && ` · ${streak} in a row!`}
        </small>
      </p>
      <p>
        <b>{question.ask}</b>
      </p>
      {order.map((i) => (
        <button
          key={i}
          onClick={() => onChoose(i)}
          disabled={chosen !== undefined}
          className={chosen !== undefined && i === question.answer ? "right" : undefined}
        >
          {question.choices[i]}
        </button>
      ))}
      {chosen !== undefined && (
        <p>
          {right ? "Right!" : `Not quite, it's "${question.choices[question.answer]}".`}{" "}
          <small>
            Source:{" "}
            <a href={question.source} target="_blank" rel="noreferrer">
              {question.source.replace("https://", "")}
            </a>
          </small>{" "}
          <button onClick={onNext}>Next question</button>
        </p>
      )}
    </div>
  );
}
