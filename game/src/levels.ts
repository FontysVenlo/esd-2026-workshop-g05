// each level is a list of steps:
// "say" shows a line, "question" waits for the right choice, "task" waits until check() is happy

export type Result = {
  data?: Record<string, any> | null;
  errors?: { message: string }[];
};

export type Step =
  | { type: "say"; text: string }
  | { type: "question"; ask: string; code?: string; choices: string[]; answer: number; wrong: string; right: string }
  | { type: "task"; start: string; check: (result: Result) => boolean; wrong: string };

export type Level = {
  title: string;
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
      { type: "say", text: "First let's read the schema. It says what you can ask for." },
      {
        type: "question",
        ask: "Can Track.artist be null?",
        code: SCHEMA,
        choices: ["Yes", "No"],
        answer: 0,
        wrong: "Look again: is there a ! after Artist?",
        right: "Yes! No ! after Artist, so a track can come back without an artist.",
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
      },
      { type: "say", text: "Nice! That's all the card needs. You get exactly the fields you ask for." },
    ],
  },
];
