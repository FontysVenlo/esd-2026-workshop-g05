// each level is a list of steps:
// "say" shows a line, "question" waits for the right choice, "task" waits until check() is happy,
// "lookups" runs a query with tracing and shows every data lookup the server made.
// quiz levels: "card" is something to read, "quiz" is a question with an explanation either way,
// "score" shows the points at the end

export type Result = {
  data?: Record<string, any> | null;
  errors?: { message: string }[];
  extensions?: { lookups?: Lookup[] };
};

export type Lookup = { what: string; id?: string };

// hints go from a small nudge to the full solution, one per click on "Ask Hexa".
// "code" replaces what's in the editor (a fill-in template or the solution)
// resty, the rival (a REST API). poses for the showdown in level 4
export type RestyPose = "idle" | "taunt" | "block" | "dizzy" | "proud" | "handshake";
export type HexaPose = "idle" | "punch" | "handshake";

// hexa's face in the dialog box (one png per pose in public/assets)
export type Mood = "wave" | "explain" | "point" | "think" | "thumbsup" | "cheer" | "shock" | "sad" | "lift";

export type Hint = { say: string; code?: string; source?: string; story?: boolean };

// every line that explains GraphQL names its source on graphql.org

export type Step =
  | {
      type: "say";
      text: string;
      source?: string;
      story?: boolean; // only story or tone, nothing about GraphQL, so no source needed
      who?: "resty"; // resty says it instead of hexa
      mood?: Mood; // default: explain
      round?: string; // showdown: a new round starts
      resty?: RestyPose;
      hexa?: HexaPose;
    }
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
      ask: string; // what to do, hexa says it when the task starts
      start: string;
      startVariables?: string;
      check: (result: Result, query: string) => boolean;
      wrong: string;
      hints: Hint[];
    }
  | { type: "lookups"; query: string; text: string; source: string }
  | { type: "card"; title: string; text: string; source: string; measure?: boolean }
  | {
      type: "quiz";
      ask: string;
      code?: string;
      choices: string[];
      answer: number;
      explain: string; // why, shown after every answer
      source: string;
      // showdown: who the right answer agrees with (default hexa)
      winner?: "resty" | "draw";
    }
  | { type: "score" };

export type Level = {
  title: string;
  variables?: boolean; // show the variables box
  quiz?: boolean; // reading quiz, no editor
  showdown?: boolean; // hexa vs. resty in the arena
  reset?: boolean; // put the api data back to the start when the level begins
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

// level 5: the broken queries and what the api really answers
const BROKEN_FIELD = '{\n  playlist(id: "p1") {\n    title\n  }\n}';
const BROKEN_FIELD_RESPONSE = `{
  "errors": [
    { "message": "Cannot query field \\"title\\" on type \\"Playlist\\".", ... }
  ]
}`;
const BROKEN_ID = '{\n  playlist(id: "p9") {\n    name\n  }\n}';
const BROKEN_ID_RESPONSE = `{
  "errors": [
    { "message": "Playlist \\"p9\\" not found.", "path": ["playlist"], ... }
  ],
  "data": { "playlist": null }
}`;

export const levels: Level[] = [
  {
    title: "Level 1: Schema and your first query",
    steps: [
      { type: "say", text: "Hi, I'm Hexa!", story: true, mood: "wave" },
      {
        type: "say",
        text: "One rule: codewords only come from our slides. Digging them out of the repo, or asking an AI to do it, is against the rules.", story: true,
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
      {
        type: "task",
        ask: "The playlist card on the home screen loads way too much. Ask only for the name of playlist p1.",
        start: '{\n  playlist(id: "p1") {\n    id\n    name\n    tracks {\n      title\n    }\n  }\n}',
        // only the name of p1, nothing else
        check: (result) => {
          const playlist = result.data?.playlist;
          return !result.errors && playlist?.name === "Evening Coding" && Object.keys(playlist).length === 1;
        },
        wrong: "Not quite. Only the name of p1, nothing else.",
        hints: [
          { say: "Remember? In GraphQL you get exactly the fields you write down.", source: "https://graphql.org/learn/queries/" },
          { say: "You need playlist(id: ...) and inside it only name.", source: "https://graphql.org/learn/queries/" },
          { say: "Fill in the blank and run it.", story: true, code: '{\n  playlist(id: "p1") {\n    ___\n  }\n}' },
          {
            say: "Here's the solution: playlist finds the playlist, name is the only field we want. Now run it!", source: "https://graphql.org/learn/queries/",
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
      {
        type: "say",
        text: "In GraphQL you can go deeper: put the fields of an object inside its { } and you get it all in one request.",
        source: "https://graphql.org/learn/queries/",
      },
      {
        type: "task",
        ask: "For all playlists, get the name, the track titles and the artist name. One request!",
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
          { say: "Start with playlists instead of playlist(id: ...). Inside: name and tracks. Inside tracks: title and artist.", source: "https://graphql.org/learn/queries/" },
          {
            say: "Fill in the blanks.", story: true,
            code: "{\n  playlists {\n    name\n    tracks {\n      ___\n      artist {\n        ___\n      }\n    }\n  }\n}",
          },
          {
            say: "Here's the solution: three levels deep, still one request. Now run it!", source: "https://graphql.org/learn/queries/",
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
        who: "resty",
        text: "Six lookups for one request? Chatty much?",
        source: "https://graphql.org/learn/performance/",
      },
      {
        type: "say",
        text: "Fair. That's the N+1 problem: one lookup for the list, then one more for every item in it.",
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
      {
        type: "say",
        text: "Don't glue values into the query. Use variables: $id in the query, the value goes in the variables box.",
        source: "https://graphql.org/learn/queries/",
      },
      {
        type: "task",
        ask: 'Turn "p1" and 10 into $id and $limit. The values are already in the variables box.',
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
          { say: "Declare them after the name: PlaylistDetails($id: ID!, $limit: Int!). Use them: id: $id and limit: $limit.", source: "https://graphql.org/learn/queries/" },
          {
            say: "Fill in the blanks.", story: true,
            code: "query PlaylistDetails($id: ID!, $limit: Int!) {\n  playlist(id: ___) {\n    name\n    tracks(limit: ___) {\n      title\n    }\n  }\n}",
          },
          {
            say: "Here's the solution. The query stays the same, only the variables change. Now run it!", source: "https://graphql.org/learn/queries/",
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
  {
    title: "Level 4: REST vs. GraphQL",
    quiz: true,
    showdown: true,
    steps: [
      {
        type: "say",
        text: "The team asks if GraphQL is worth it for MusicShelf. Resty says REST does it all. Let's settle it!", story: true,
      },
      { type: "say", who: "resty", resty: "idle", text: "Nice hexagon, kid. Read your cards, I'll wait.", story: true },
      {
        type: "say",
        who: "resty",
        resty: "taunt",
        round: "Round 1 · Fetching",
        text: "My endpoints give you everything!",
        source: "https://graphql.org/learn/serving-over-http/",
      },
      {
        type: "card",
        title: "A · One endpoint",
        text: "REST: every resource has its own URL, like /playlists/p1 or /tracks/t1. GraphQL: one endpoint, usually /graphql, and the API is built around types and fields.",
        source: "https://graphql.org/learn/serving-over-http/",
      },
      {
        type: "card",
        title: "B · Measured live",
        text: "We just loaded the detail screen of p1 from our own API, once with REST (without include) and once with GraphQL. GraphQL gets exactly the data you ask for in a single request.",
        source: "https://graphql.org/",
        measure: true,
      },
      {
        type: "quiz",
        ask: "How many requests did REST need for the detail screen of p1 (card B)?",
        choices: ["1", "2", "4", "6"],
        answer: 2,
        explain: "Four: the playlist, its two tracks and the artist once. GraphQL needed one.",
        source: "https://graphql.org/",
      },
      {
        type: "quiz",
        ask: "MusicShelf builds a mobile app for slow networks. What helps most?",
        choices: [
          "One request with only the fields the screen needs",
          "More endpoints, one per screen element",
          "Loading everything once and keeping it on the phone",
          "Sending the data as XML",
        ],
        answer: 0,
        explain: "Fewer requests and smaller responses matter most on slow networks. That's exactly what GraphQL is good at.",
        source: "https://graphql.org/",
      },
      { type: "say", who: "resty", resty: "dizzy", text: "Ugh... fine, that round is yours.", story: true },
      {
        type: "say",
        who: "resty",
        resty: "taunt",
        hexa: "idle",
        round: "Round 2 · Versioning",
        text: "Just ship /v2!",
        source: "https://graphql.org/faq/best-practices/",
      },
      {
        type: "card",
        title: "C · Versioning",
        text: "GraphQL can be versioned, but it avoids it by design: new fields don't break old queries, and old fields get deprecated instead of removed.",
        source: "https://graphql.org/faq/best-practices/",
      },
      {
        type: "quiz",
        ask: "MusicShelf opens its API to other developers and adds a new field. Do old queries break?",
        choices: [
          "Yes, everyone has to switch to /v2",
          "No, old queries keep working; old fields get deprecated",
          "Only queries that use fragments",
        ],
        answer: 1,
        explain: "Clients only get the fields they ask for, so a new field changes nothing for them. Old fields are deprecated, not versioned.",
        source: "https://graphql.org/faq/best-practices/",
      },
      { type: "say", who: "resty", resty: "dizzy", text: "Okay, okay. No /v2.", story: true },
      {
        type: "say",
        who: "resty",
        resty: "taunt",
        hexa: "idle",
        round: "Round 3 · Caching",
        text: "My URLs cache themselves. Yours?",
        source: "https://graphql.org/learn/caching/",
      },
      {
        type: "card",
        title: "D · Caching",
        text: "With GraphQL there is no URL per object, so plain HTTP caching needs help: a globally unique id field, and queries may be sent with GET.",
        source: "https://graphql.org/learn/caching/",
      },
      {
        type: "quiz",
        ask: "Our CDN caches by URL, but every GraphQL query goes to /graphql with POST. What does graphql.org suggest?",
        choices: [
          "Turn caching off, GraphQL can't be cached",
          "Add a REST endpoint next to every query",
          "Send queries with GET and give objects a globally unique id",
        ],
        answer: 2,
        winner: "resty",
        explain: "POST to one URL is hard to cache by URL. Queries may be sent with GET, and a global id helps clients cache objects.",
        source: "https://graphql.org/learn/caching/",
      },
      { type: "say", who: "resty", resty: "proud", text: "Ha! That one's mine.", story: true },
      {
        type: "say",
        text: "Fair point, Resty. Caching by URL is easier with REST.",
        source: "https://graphql.org/learn/caching/",
      },
      { type: "say", who: "resty", resty: "taunt", hexa: "idle", round: "Final round", text: "So you'll replace me?", story: true },
      {
        type: "quiz",
        ask: "True or false: with GraphQL you have to replace your REST API.",
        winner: "draw",
        choices: ["True", "False"],
        answer: 1,
        explain: "False. GraphQL isn't a replacement for REST, both can live side by side.",
        source: "https://graphql.org/faq/getting-started/",
      },
      {
        type: "quiz",
        ask: "A second service for artists is added. Can GraphQL sit in front of the existing REST endpoints?",
        winner: "draw",
        choices: [
          "No, GraphQL needs its own database",
          "Yes, GraphQL can be a layer over existing services and REST APIs",
          "Only if the REST API is rewritten first",
        ],
        answer: 1,
        explain: "Resolvers can get data from anywhere, also from REST APIs you already have.",
        source: "https://graphql.org/faq/getting-started/",
      },
      {
        type: "say",
        hexa: "handshake",
        resty: "handshake",
        text: "Replace you? Nope. GraphQL isn't a replacement for REST, both can co-exist.",
        source: "https://graphql.org/faq/getting-started/",
      },
      { type: "say", who: "resty", text: "...Deal. Good fight, kid.", story: true },
      { type: "score" },
    ],
  },
  {
    title: "Level 5: Understanding errors",
    steps: [
      // hexa's lines come from a query too, and someone broke it
      { type: "say", text: "null", story: true },
      { type: "say", text: "...that was supposed to be my line! A colleague broke some queries. Let's find out what went wrong.", story: true },
      {
        type: "question",
        ask: "What kind of error is this?",
        code: BROKEN_FIELD + "\n\n# response\n" + BROKEN_FIELD_RESPONSE,
        choices: [
          "A validation error: the query doesn't fit the schema, so nothing runs",
          "A field error while running: data plus errors",
          "A network error: the server wasn't reached",
        ],
        answer: 0,
        wrong: "Not quite. Look at the response: is there any data at all?",
        right: "Right! The server checks the query against the schema first. One wrong field and nothing runs, so there is no data.",
        source: "https://graphql.org/learn/validation/",
      },
      {
        type: "task",
        ask: "Fix it: a playlist has no title. Ask for its name instead.",
        start: BROKEN_FIELD,
        check: (result) => !result.errors && !!result.data?.playlist?.name,
        wrong: "Still broken. Which fields does a Playlist have?",
        hints: [
          { say: "The error says which field is wrong, and the red line in the editor shows where.", source: "https://graphql.org/learn/validation/" },
          { say: "Playlist has id, name and tracks. No title, that's on Track.", story: true },
          { say: "Here's the solution. Now run it!", story: true, code: '{\n  playlist(id: "p1") {\n    name\n  }\n}' },
        ],
      },
      {
        type: "question",
        ask: "And this one? What kind of error is it?",
        code: BROKEN_ID + "\n\n# response\n" + BROKEN_ID_RESPONSE,
        choices: [
          "A validation error: the query doesn't fit the schema, so nothing runs",
          "A field error while running: data plus errors",
          "A network error: the server wasn't reached",
        ],
        answer: 1,
        wrong: "Not quite. Look at the response: there is data, but playlist is null.",
        right: "Right! The query is valid, but one field failed while running. You get data with playlist: null, and errors says why.",
        source: "https://graphql.org/learn/response/",
      },
      {
        type: "task",
        ask: "Fix it: there is no playlist p9. Find an id that exists.",
        start: BROKEN_ID,
        check: (result) => !result.errors && !!result.data?.playlist?.name,
        wrong: "No playlist yet. Got the ids? Put one of them into playlist(id: ...).",
        hints: [
          { say: "Ask the API itself: playlists { id } lists every id there is.", story: true },
          { say: "Run this first, then use one of the ids in the playlist query.", story: true, code: "{\n  playlists {\n    id\n  }\n}" },
          { say: "Here's the solution. Now run it!", story: true, code: '{\n  playlist(id: "p2") {\n    name\n  }\n}' },
        ],
      },
      {
        type: "say",
        text: "My lines are back! A validation error stops the whole query, a field error only nulls that one field.",
        source: "https://graphql.org/learn/response/",
      },
    ],
  },
  {
    title: "Level 6: Mutations",
    reset: true,
    steps: [
      {
        type: "say",
        text: "Reading is done, now we change data. In GraphQL that's a mutation: it looks like a query, but starts with mutation.",
        source: "https://graphql.org/learn/mutations/",
      },
      {
        type: "task",
        ask: "Give a playlist a new name with renamePlaylist. Fill in the blanks and ask for id and name back.",
        start: "mutation {\n  renamePlaylist(input: { playlistId: ___, name: ___ }) {\n    ___\n  }\n}",
        check: (result, query) => {
          const playlist = result.data?.renamePlaylist;
          return !result.errors && query.trim().startsWith("mutation") && !!playlist?.id && !!playlist?.name;
        },
        wrong: "Not yet. Is the id a real playlist in quotes, the name a string in quotes, and do you ask for id and name?",
        hints: [
          { say: "The blanks are values, like arguments in a query. Strings go in quotes.", source: "https://graphql.org/learn/mutations/" },
          { say: 'playlistId is an id like "p1". name is any new name, like "Late Night Coding". After the ( ) pick the fields: id and name.', source: "https://graphql.org/learn/mutations/" },
          {
            say: "Fill in the blanks.", story: true,
            code: 'mutation {\n  renamePlaylist(input: { playlistId: "p1", name: ___ }) {\n    id\n    ___\n  }\n}',
          },
          {
            say: "Here's the solution. Now run it!", story: true,
            code: 'mutation {\n  renamePlaylist(input: { playlistId: "p1", name: "Late Night Coding" }) {\n    id\n    name\n  }\n}',
          },
        ],
      },
      {
        type: "question",
        ask: "Why don't you need an extra query afterwards to see the new name?",
        choices: [
          "The mutation returns the changed playlist, and you pick its fields like in a query",
          "The game reloads all data on its own",
          "Mutations always send back every field",
        ],
        answer: 0,
        wrong: "Not quite. Look at what your mutation sent back.",
        right: "Right! A mutation returns the changed object, and you choose its fields just like in a query.",
        source: "https://graphql.org/learn/mutations/",
      },
      {
        type: "say",
        text: "Change the data and read the result, all in one request.",
        source: "https://graphql.org/learn/mutations/",
      },
    ],
  },
  {
    title: "Level 7: Final quiz",
    quiz: true,
    steps: [
      { type: "say", text: "Last round! Let's see what stuck. Every answer comes from today's slides.", story: true, mood: "lift" },
      { type: "say", who: "resty", text: "Let's see if you were paying attention.", story: true },
      {
        type: "quiz",
        ask: "How does a GraphQL server handle a request?",
        choices: ["execute → parse → validate", "parse → validate → execute", "validate → execute → parse", "parse → execute → validate"],
        answer: 1,
        explain: "First the query text is parsed, then checked against the schema, and only a valid query gets executed.",
        source: "https://graphql.org/learn/execution/",
      },
      {
        type: "quiz",
        ask: "In artist: Artist, what does the missing ! mean?",
        choices: ["artist is a list", "artist is required", "artist can be null", "artist is an ID"],
        answer: 2,
        explain: "Without ! a field is nullable. Artist! would mean it never comes back as null.",
        source: "https://graphql.org/learn/schema/",
      },
      {
        type: "quiz",
        ask: "What does this query return?",
        code: '{ playlist(id: "p1") { name } }',
        choices: [
          'The whole playlist with all its tracks',
          '{ "data": { "playlist": { "name": "Evening Coding" } } }',
          '{ "data": { "playlist": { "id": "p1", "name": "Evening Coding" } } }',
        ],
        answer: 1,
        explain: "You get exactly the fields you ask for, and the response has the same shape as the query.",
        source: "https://graphql.org/learn/queries/",
      },
      {
        type: "quiz",
        ask: "What is the N+1 problem?",
        choices: [
          "N+1 HTTP requests from the client",
          "A query with N+1 fields",
          "One lookup for a list, then N more lookups for the nested data of each item",
          "A schema with N+1 types",
        ],
        answer: 2,
        explain: "Like in level 2: one lookup for the list, then one for every item in it. Batching fixes it.",
        source: "https://graphql.org/learn/performance/",
      },
      {
        type: "quiz",
        ask: "Which one should you never do?",
        code: 'A: `{ playlist(id: "${userInput}") { name } }`\nB: query ($id: ID!) { playlist(id: $id) { name } }  + variables { "id": "..." }',
        choices: ["A: glue the user input into the query string", "B: use a variable and send the value as JSON"],
        answer: 0,
        explain: "Values from users belong in a separate JSON dictionary of variables, not in the query string.",
        source: "https://graphql.org/learn/queries/",
      },
      {
        type: "quiz",
        ask: "A field fails while the query runs (unknown playlist id). What comes back?",
        choices: [
          "Only errors, no data",
          'data with "playlist": null, plus an entry in errors',
          "Only data, the playlist is just null",
        ],
        answer: 1,
        explain: "A field error sets that field to null and adds an entry to errors. The rest of data still comes back.",
        source: "https://graphql.org/learn/response/",
      },
      {
        type: "quiz",
        ask: "True or false: if you query a field that doesn't exist, it just comes back as null.",
        choices: ["True", "False"],
        answer: 1,
        explain: "False. That's a validation error: nothing gets executed and there is no data at all.",
        source: "https://graphql.org/learn/validation/",
      },
      {
        type: "quiz",
        ask: "Two mutation fields in one operation: how do they run?",
        choices: ["In parallel", "As one transaction", "One after the other, but not as a transaction", "Only the first one runs"],
        answer: 2,
        explain: "Mutation fields run one after the other. If one fails, the ones before it are not undone.",
        source: "https://graphql.org/learn/mutations/",
      },
      { type: "score" },
    ],
  },
];
