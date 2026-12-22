import { useState } from "react";
import { opensLevel } from "./checkpoints";
import Bonus from "./Bonus";
import Training from "./Training";
import Golf from "./Golf";
import { play } from "./sounds";

// end of a level: everyone looks at the slides, the next level needs the codeword from there
type Props = { nextLevel: number; hasNext: boolean; onUnlock: () => void };

export default function Checkpoint({ nextLevel, hasNext, onUnlock }: Props) {
  const [codeword, setCodeword] = useState("");
  const [wrong, setWrong] = useState(false);
  const [training, setTraining] = useState(false);
  const [golf, setGolf] = useState(false);

  // for everyone who is done early: the bonus task and the training room
  const extras = (
    <>
      <Bonus level={nextLevel - 1} />
      <p>
        <button onClick={() => setTraining(!training)}>Hexa's training room</button>{" "}
        <button onClick={() => setGolf(!golf)}>Query golf</button>
      </p>
      {training && <Training upTo={nextLevel - 1} />}
      {golf && <Golf upTo={nextLevel - 1} />}
    </>
  );

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (opensLevel(nextLevel, codeword)) {
      play("unlock");
      return onUnlock();
    }
    play("locked");
    setWrong(true);
  }

  if (!hasNext) {
    return (
      <div className="checkpoint">
        <img src="/assets/hexa-cheer.png" alt="Hexa cheering" width={192} height={192} />
        <h1>That's a wrap!</h1>
        <p>You played all seven levels. Thanks for joining the GraphQL Workshop!</p>
        {extras}
      </div>
    );
  }

  // the break comes after level 3, the basics are done then
  const isBreak = nextLevel === 3;

  return (
    <div className={isBreak ? "checkpoint break" : "checkpoint"}>
      {isBreak ? (
        <>
          <img src="/assets/hexa-lift.png" alt="Hexa lifting a dumbbell" width={192} height={192} />
          <h1>Break time!</h1>
          <p className="big">Back in 10. Your progress is saved.</p>
        </>
      ) : (
        <>
          <img src="/assets/hexa-point.png" alt="Hexa pointing to the front" width={192} height={192} />
          <h1>Eyes up front!</h1>
        </>
      )}
      <p>Level {nextLevel} opens with the codeword from our slides.</p>
      <form onSubmit={onSubmit}>
        <input
          aria-label="Codeword"
          value={codeword}
          onChange={(e) => {
            setCodeword(e.target.value);
            setWrong(false);
          }}
          autoComplete="off"
          spellCheck={false}
        />{" "}
        <button>Unlock</button>
      </form>
      {wrong && <p className="wrong">That's not it. Check the slide again.</p>}
      <p>Done early? Try this while you wait:</p>
      {extras}
    </div>
  );
}
