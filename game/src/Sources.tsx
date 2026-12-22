import { levels } from "./levels";
import { bonuses } from "./bonuses";
import { training } from "./trainingQuestions";
import { holes } from "./golfHoles";

// every page on graphql.org the game quotes, with where it's used.
// it's collected from the game data, so it can't get out of date
function collect() {
  const pages = new Map<string, Set<string>>();
  const add = (url: string | undefined, where: string) => {
    if (!url) return;
    if (!pages.has(url)) pages.set(url, new Set());
    pages.get(url)!.add(where);
  };
  for (const level of levels) {
    const where = level.title.split(":")[0];
    for (const step of level.steps) {
      if ("source" in step) add(step.source, where);
      if (step.type === "task") for (const hint of step.hints) add(hint.source, where);
    }
  }
  for (const bonus of Object.values(bonuses)) add(bonus.source, "Bonus tasks");
  for (const question of training) add(question.source, "Training room");
  for (const hole of holes) add(hole.source, "Query golf");
  return [...pages].sort(([a], [b]) => a.localeCompare(b));
}

export default function Sources({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" role="dialog" aria-label="Sources">
      <div className="sheet">
        <h1>Sources</h1>
        <p>Everything Hexa explains comes from the official GraphQL docs. Here's every page we used.</p>
        <ul className="sources">
          {collect().map(([url, where]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">
                {url.replace("https://", "")}
              </a>
              <small> · {[...where].join(", ")}</small>
            </li>
          ))}
        </ul>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
