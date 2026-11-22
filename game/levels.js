// level 1 as a list of steps. "say" works, "task" is not checked yet
const levels = [
  {
    title: "Level 1: Your first query",
    steps: [
      { type: "say", text: "Hi, I'm Hexa!" },
      { type: "say", text: "The home screen shows a playlist card, but right now we load way too much data for it." },
      { type: "say", text: "Let's fix that. Ask only for the name of playlist p1." },
      { type: "task", start: "{\n  playlist(id: \"p1\") {\n    id\n    name\n    tracks {\n      title\n    }\n  }\n}" },
      { type: "say", text: "TODO: check the answer" },
    ],
  },
];
