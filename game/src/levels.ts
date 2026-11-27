// each level is a list of steps: "say" shows a line, "task" waits until check() is happy

export type Result = {
  data?: Record<string, any> | null;
  errors?: { message: string }[];
};

export type Step =
  | { type: "say"; text: string }
  | { type: "task"; start: string; check: (result: Result) => boolean; wrong: string };

export type Level = {
  title: string;
  steps: Step[];
};

export const levels: Level[] = [
  {
    title: "Level 1: Your first query",
    steps: [
      { type: "say", text: "Hi, I'm Hexa!" },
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
