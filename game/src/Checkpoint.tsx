import { useState } from "react";

// end of a level: everyone looks at the slides, the next level needs the codeword from there
export default function Checkpoint({ nextLevel }: { nextLevel: number }) {
  const [codeword, setCodeword] = useState("");

  function onUnlock(e: React.FormEvent) {
    e.preventDefault();
    // TODO: check the codeword
  }

  return (
    <div className="checkpoint">
      <img src="/hexa.png" alt="Hexa" width={128} height={128} />
      <h1>Eyes up front!</h1>
      <p>Level {nextLevel} opens with the codeword from our slides.</p>
      <form onSubmit={onUnlock}>
        <input
          aria-label="Codeword"
          value={codeword}
          onChange={(e) => setCodeword(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />{" "}
        <button>Unlock</button>
      </form>
    </div>
  );
}
