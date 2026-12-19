import { useEffect, useState } from "react";

// loads the detail screen of p1 twice, with REST and with GraphQL, and counts what came back.
// the screen only shows the playlist name, the track titles and the artist names
type Numbers = { requests: number; bytes: number; unused: number };

const NEEDED = ["name", "title"];

// fields in a REST object the screen doesn't show
function unusedFields(object: Record<string, unknown>) {
  return Object.keys(object).filter((key) => !NEEDED.includes(key)).length;
}

async function viaRest(): Promise<Numbers> {
  const numbers = { requests: 0, bytes: 0, unused: 0 };
  async function get(path: string) {
    const res = await fetch("/rest" + path);
    const text = await res.text();
    numbers.requests++;
    numbers.bytes += new Blob([text]).size;
    const object = JSON.parse(text);
    numbers.unused += unusedFields(object);
    return object;
  }

  const playlist = await get("/playlists/p1");
  const tracks = await Promise.all(playlist.trackIds.map((id: string) => get("/tracks/" + id)));
  // every artist only once
  const artistIds = [...new Set(tracks.map((t) => t.artistId))];
  await Promise.all(artistIds.map((id) => get("/artists/" + id)));
  return numbers;
}

async function viaGraphql(): Promise<Numbers> {
  const res = await fetch("/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: '{ playlist(id: "p1") { name tracks { title artist { name } } } }' }),
  });
  const text = await res.text();
  return { requests: 1, bytes: new Blob([text]).size, unused: 0 };
}

export default function Measure() {
  const [rest, setRest] = useState<Numbers>();
  const [graphql, setGraphql] = useState<Numbers>();

  useEffect(() => {
    viaRest().then(setRest);
    viaGraphql().then(setGraphql);
  }, []);

  if (!rest || !graphql) return <p>Measuring...</p>;
  return (
    <table className="measure">
      <thead>
        <tr>
          <th></th>
          <th>Requests</th>
          <th>Bytes</th>
          <th>Fields the screen doesn't use</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>REST</td>
          <td>{rest.requests}</td>
          <td>{rest.bytes}</td>
          <td>{rest.unused}</td>
        </tr>
        <tr>
          <td>GraphQL</td>
          <td>{graphql.requests}</td>
          <td>{graphql.bytes}</td>
          <td>{graphql.unused}</td>
        </tr>
      </tbody>
    </table>
  );
}
