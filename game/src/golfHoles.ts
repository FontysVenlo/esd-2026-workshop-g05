// query golf: the game shows a response, you look for the shortest query that returns exactly that.
// length = characters without whitespace. par = our own shortest query, written in "solution"

export type Hole = {
  level: number; // only shows up after this level
  title: string;
  target: Record<string, unknown>; // the data that has to come back
  solution: string;
  source: string;
};

export const holes: Hole[] = [
  {
    level: 1,
    title: "Just the names",
    target: { playlists: [{ name: "Evening Coding" }, { name: "Morning Walk" }] },
    solution: "{playlists{name}}",
    source: "https://graphql.org/learn/queries/",
  },
  {
    level: 2,
    title: "Who sings on p2?",
    target: { playlist: { tracks: [{ artist: { name: "Mira Vale" } }] } },
    solution: '{playlist(id:"p2"){tracks{artist{name}}}}',
    source: "https://graphql.org/learn/queries/",
  },
  {
    level: 3,
    title: "Only the first track",
    target: { playlist: { name: "Evening Coding", tracks: [{ title: "Quiet Lines" }] } },
    solution: '{playlist(id:"p1"){name tracks(limit:1){title}}}',
    source: "https://graphql.org/learn/queries/",
  },
  {
    level: 4,
    title: "Slim it down",
    target: {
      playlist: {
        name: "Evening Coding",
        tracks: [
          { title: "Quiet Lines", artist: { name: "Mira Vale" } },
          { title: "River Lights", artist: { name: "Mira Vale" } },
        ],
      },
    },
    solution: '{playlist(id:"p1"){name tracks{title artist{name}}}}',
    source: "https://graphql.org/",
  },
  {
    level: 5,
    title: "Two at once",
    target: { first: { name: "Evening Coding" }, second: { name: "Morning Walk" } },
    solution: '{first:playlist(id:"p1"){name}second:playlist(id:"p2"){name}}',
    source: "https://graphql.org/learn/queries/",
  },
  {
    level: 6,
    title: "Rename in one shot",
    target: { renamePlaylist: { name: "Golf" } },
    solution: 'mutation{renamePlaylist(input:{playlistId:"p1",name:"Golf"}){name}}',
    source: "https://graphql.org/learn/mutations/",
  },
];

export const strokes = (query: string) => query.replace(/\s/g, "").length;
