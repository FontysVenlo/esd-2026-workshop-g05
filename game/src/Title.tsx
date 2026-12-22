import { useEffect, useState } from "react";

// first screen. it also checks the setup: if the api answers, docker and everything else work.
// participants open it once before the workshop and should see "Setup OK"
type Check = "checking" | "ok" | "failed";

export default function Title({ onStart }: { onStart: () => void }) {
  const [api, setApi] = useState<Check>("checking");

  useEffect(() => {
    fetch("/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "{ playlists { id } }" }),
    })
      .then((res) => res.json())
      .then((json) => setApi(json.data?.playlists?.length ? "ok" : "failed"))
      .catch(() => setApi("failed"));
  }, []);

  return (
    <div className="title">
      <img className="logo" src="/assets/logo.png" alt="GraphQL Workshop" width={480} height={144} />
      <img src={api === "failed" ? "/assets/hexa-shock.png" : "/assets/hexa-wave.png"} alt="Hexa" width={192} height={192} />
      <ul className="setup">
        <li className="ok">✔ Game is running</li>
        {api === "checking" && <li>… Talking to the API</li>}
        {api === "ok" && <li className="ok">✔ API answers</li>}
        {api === "failed" && <li className="bad">✘ The API doesn't answer. Run the start script again, or ask us.</li>}
      </ul>
      {api === "ok" && <h1>Setup OK!</h1>}
      {api === "ok" && <p>See you at the workshop. Codewords only come from our slides.</p>}
      <button onClick={onStart} disabled={api !== "ok"}>
        Start
      </button>
    </div>
  );
}
