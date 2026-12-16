// each level is a list of steps:
// "say" shows a line, "question" waits for the right choice, "task" waits until check() is happy,
// "lookups" runs a query with tracing and shows every data lookup the server made

export type Result = {
  data?: Record<string, any> | null;
  errors?: { message: string }[];
  extensions?: { lookups?: Lookup[] };
};

export type Lookup = { what: string; id?: string };

// hints go from a small nudge to the full solution, one per click on "Ask Hexa".
// "code" replaces what's in the editor (a fill-in template or the solution)
export type Hint = { say: string; code?: string; source?: string };

// every line that explains GraphQL names its source on graphql.org

export type Step =
  | { type: "say"; text: string; source?: string }
  | {
      type: "question";
      ask: string;
      code?: string;
      choices: string[];
      answer: number;
      wrong: string;
      right: string;
      source: string;
      // after the right answer, run this so you see the real response
      show?: { query: string; variables: string };
    }
  | {
      type: "task";
      start: string;
      startVariables?: string;
      check: (result: Result, query: string) => boolean;
      wrong: string;
      hints: Hint[];
    }
  | { type: "lookups"; query: string; text: string; source: string };

export type Level = {
  title: string;
  variables?: boolean; // show the variables box
  steps: Step[];
};

// the part of our schema (src/server.ts) that level 1 talks about
const SCHEMA = `type Track {
  id: ID!
  title: String!
  durationSeconds: Int!
  artist: Artist
}

type Playlist {
  id: ID!
  name: String!
  tracks(limit: Int! = 10): [Track!]!
}`;

export const levels: Level[] = [
  {
    title: "Level 1: Schema and your first query",
    steps: [
      { type: "say", text: "Hi, I'm Hexa!" },
      {
        type: "say",
        text: "One rule: codewords only come from our slides. Digging them out of the repo, or asking an AI to do it, is against the rules.",
      },
      {
        type: "say",
        text: "First let's read the schema. It says what you can ask for.",
        source: "https://graphql.org/learn/schema/",
      },
      {
        type: "question",
        ask: "Can Track.artist be null?",
        code: SCHEMA,
        choices: ["Yes", "No"],
        answer: 0,
        wrong: "Look again: is there a ! after Artist?",
        right: "Yes! No ! after Artist, so a track can come back without an artist.",
        source: "https://graphql.org/learn/schema/",
      },
      {
        type: "question",
        ask: "What does [Track!]! mean?",
        code: SCHEMA,
        choices: [
          "The list can be null, the tracks inside can't",
          "The list is never null and has no null tracks",
          "Both the list and the tracks can be null",
        ],
        answer: 1,
        wrong: "Not quite. Each ! belongs to the thing right before it.",
        right: "Right! The outer ! is for the list, the inner ! for every track in it.",
        source: "https://graphql.org/learn/schema/",
      },
      { type: "say", text: "The home screen shows a playlist card, but right now we load way too much data for it." },
      { type: "say", text: "Let's fix that. Ask only for the name of playlist p1." },
      {
        type: "task",
        start: '{\n  playlist(id: "p1") {\n    id\n    name\n    tracks {\n      title\n    }\n  }\n}',
        // only the name of p1, nothing else
        check: (result) => {
          const playlist = result.data?.playlist;
          return !result.errors && playlist?.name === "Evening Coding" && Object.keys(playlist).length === 1;
        },
        wrong: "Not quite. Only the name of p1, nothing else.",
        hints: [
          { say: "Remember? In GraphQL you get exactly the fields you write down.", source: "https://graphql.org/learn/queries/" },
          { say: "You need playlist(id: ...) and inside it only name." },
          { say: "Fill in the blank and run it.", code: '{\n  playlist(id: "p1") {\n    ___\n  }\n}' },
          {
            say: "Here's the solution: playlist finds the playlist, name is the only field we want. Now run it!",
            code: '{\n  playlist(id: "p1") {\n    name\n  }\n}',
          },
        ],
      },
      {
        type: "say",
        text: "Nice! That's all the card needs. You get exactly the fields you ask for.",
        source: "https://graphql.org/learn/queries/",
      },
    ],
  },
  {
    title: "Level 2: Nesting, resolvers and N+1",
    steps: [
      { type: "say", text: "The detail screen needs playlists, their tracks and the artists. That used to take lots of requests." },
      {
        type: "say",
        text: "In GraphQL you can go deeper: put the fields of an object inside its { } and you get it all in one request.",
        source: "https://graphql.org/learn/queries/",
      },
      { type: "say", text: "For all playlists, get the name, the track titles and the artist name. One request!" },
      {
        type: "task",
        start: '{\n  playlist(id: "p1") {\n    name\n  }\n}',
        check: (result) => {
          const playlists = result.data?.playlists;
          return (
            !result.errors &&
            Array.isArray(playlists) &&
            playlists.length === 2 &&
            playlists.every(
              (p: any) =>
                p.name && Array.isArray(p.tracks) && p.tracks.every((t: any) => t.title && t.artist?.name),
            )
          );
        },
        wrong: "Almost. I need every playlist with its name, and every track with title and artist name.",
        hints: [
          { say: "Like on the slide: a field that is an object gets its own { } with the fields you want.", source: "https://graphql.org/learn/queries/" },
          { say: "Start with playlists instead of playlist(id: ...). Inside: name and tracks. Inside tracks: title and artist." },
          {
            say: "Fill in the blanks.",
            code: "{\n  playlists {\n    name\n    tracks {\n      ___\n      artist {\n        ___\n      }\n    }\n  }\n}",
          },
          {
            say: "Here's the solution: three levels deep, still one request. Now run it!",
            code: "{\n  playlists {\n    name\n    tracks {\n      title\n      artist {\n        name\n      }\n    }\n  }\n}",
          },
        ],
      },
      { type: "say", text: "One request, everything the screen needs.", source: "https://graphql.org/learn/queries/" },
      {
        type: "question",
        ask: "How many data lookups did the server make for that query?",
        choices: ["3", "4", "6", "9"],
        answer: 2,
        wrong: "Not quite. Every field with its own resolver can look something up. Count playlists, tracks and artists.",
        right: "Six! Every resolver did its own lookup. Let's watch them.",
        source: "https://graphql.org/learn/execution/",
      },
      {
        type: "lookups",
        query: "{ playlists { name tracks { title artist { name } } } }",
        text: "1 for the playlists, 1 for the tracks of each playlist, 1 for the artist of each track. River Lights loads its artist twice!",
        source: "https://graphql.org/learn/execution/",
      },
      {
        type: "say",
        text: "That's the N+1 problem: one lookup for the list, then one more for every item in it.",
        source: "https://graphql.org/learn/performance/",
      },
      {
        type: "say",
        text: "The fix is batching: collect all the artist ids first, then load them in one go.",
        source: "https://graphql.org/learn/performance/",
      },
    ],
  },
  {
    title: "Level 3: Arguments and variables",
    variables: true,
    steps: [
      { type: "say", text: "The app must show any playlist, not just p1." },
      {
        type: "say",
        text: "Don't glue values into the query. Use variables: $id in the query, the value goes in the variables box.",
        source: "https://graphql.org/learn/queries/",
      },
      { type: "say", text: 'Turn "p1" and 10 into $id and $limit. The values are already in the variables box.' },
      {
        type: "task",
        start: 'query PlaylistDetails {\n  playlist(id: "p1") {\n    name\n    tracks(limit: 10) {\n      title\n    }\n  }\n}',
        startVariables: '{\n  "id": "p2",\n  "limit": 1\n}',
        check: (result, query) => {
          const playlist = result.data?.playlist;
          return (
            !result.errors &&
            query.includes("$id") &&
            query.includes("$limit") &&
            playlist?.name === "Morning Walk" &&
            playlist.tracks?.length === 1
          );
        },
        wrong: "Not yet. Use $id and $limit in the query, so the values come from the variables box.",
        hints: [
          { say: "Variables need two things: you declare them, and you use them.", source: "https://graphql.org/learn/queries/" },
          { say: "Declare them after the name: PlaylistDetails($id: ID!, $limit: Int!). Use them: id: $id and limit: $limit." },
          {
            say: "Fill in the blanks.",
            code: "query PlaylistDetails($id: ID!, $limit: Int!) {\n  playlist(id: ___) {\n    name\n    tracks(limit: ___) {\n      title\n    }\n  }\n}",
          },
          {
            say: "Here's the solution. The query stays the same, only the variables change. Now run it!",
            code: "query PlaylistDetails($id: ID!, $limit: Int!) {\n  playlist(id: $id) {\n    name\n    tracks(limit: $limit) {\n      title\n    }\n  }\n}",
          },
        ],
      },
      { type: "say", text: "Same query, any playlist. Only the variables change.", source: "https://graphql.org/learn/queries/" },
      {
        type: "question",
        ask: 'What comes back for { "id": "does-not-exist" }?',
        choices: [
          "Only errors, no data",
          "data with playlist: null, plus an entry in errors",
          "An empty playlist",
        ],
        answer: 1,
        wrong: "Not quite. The request itself is fine, only one field fails.",
        right: "Right! playlist is null and errors says why. Look at the result below.",
        source: "https://graphql.org/learn/response/",
        show: {
          query: "query PlaylistDetails($id: ID!, $limit: Int!) {\n  playlist(id: $id) {\n    name\n    tracks(limit: $limit) {\n      title\n    }\n  }\n}",
          variables: '{\n  "id": "does-not-exist",\n  "limit": 1\n}',
        },
      },
      {
        type: "say",
        text: "When a field fails, you still get data for everything else, plus errors that explain what went wrong.",
        source: "https://graphql.org/learn/response/",
      },
    ],
  },
];
