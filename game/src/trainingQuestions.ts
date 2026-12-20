// hexa's training room: short questions for everyone who waits at a checkpoint.
// "level" = the topic, only levels you finished come up. not the same questions as in the levels.

export type TrainingQuestion = {
  level: number;
  ask: string;
  choices: string[];
  answer: number; // index in choices, the game shuffles them
  source: string;
};

const SCHEMA = "https://graphql.org/learn/schema/";
const QUERIES = "https://graphql.org/learn/queries/";
const EXECUTION = "https://graphql.org/learn/execution/";
const PERFORMANCE = "https://graphql.org/learn/performance/";
const VALIDATION = "https://graphql.org/learn/validation/";
const RESPONSE = "https://graphql.org/learn/response/";
const MUTATIONS = "https://graphql.org/learn/mutations/";

export const training: TrainingQuestion[] = [
  // level 1: schema and queries
  {
    level: 1,
    ask: "What does String! mean in a schema?",
    choices: ["A string that is never null", "A list of strings", "A string that may be null"],
    answer: 0,
    source: SCHEMA,
  },
  {
    level: 1,
    ask: "What comes back for { playlists { name } }?",
    choices: ["Only the name of every playlist", "Every field of every playlist", "Only the first playlist"],
    answer: 0,
    source: QUERIES,
  },
  {
    level: 1,
    ask: "Overfetching? The menu shows playlist names, the query asks for id, name and tracks. What does the menu not need?",
    choices: ["id and tracks", "name", "Nothing, it needs all of it"],
    answer: 0,
    source: QUERIES,
  },
  {
    level: 1,
    ask: 'Spot the error: { playlist(id: "p1") }',
    choices: ["playlist is an object, so it needs { } with fields", "The id must be a number", "Nothing, it's fine"],
    answer: 0,
    source: VALIDATION,
  },
  {
    level: 1,
    ask: "True or false: artist: Artist means a track always has an artist.",
    choices: ["True", "False"],
    answer: 1,
    source: SCHEMA,
  },

  // level 2: nesting, resolvers, N+1
  {
    level: 2,
    ask: "On the server, every field is backed by a...",
    choices: ["resolver", "database table", "REST endpoint"],
    answer: 0,
    source: EXECUTION,
  },
  {
    level: 2,
    ask: "True or false: the response has the same shape as the query.",
    choices: ["True", "False"],
    answer: 0,
    source: QUERIES,
  },
  {
    level: 2,
    ask: "What is the N+1 problem?",
    choices: [
      "One lookup for a list, then one more for every item in it",
      "A query with more than N fields",
      "Sending N+1 requests from the browser",
    ],
    answer: 0,
    source: PERFORMANCE,
  },
  {
    level: 2,
    ask: "What helps against N+1?",
    choices: ["Batching the lookups, e.g. with DataLoader", "More endpoints", "Asking for fewer fields"],
    answer: 0,
    source: PERFORMANCE,
  },
  {
    level: 2,
    ask: "True or false: you can get playlists, their tracks and the artists in one request.",
    choices: ["True", "False"],
    answer: 0,
    source: QUERIES,
  },

  // level 3: arguments and variables
  {
    level: 3,
    ask: "Where do the values of variables go?",
    choices: ["In a separate JSON object next to the query", "Right into the query text", "Into the URL path"],
    answer: 0,
    source: QUERIES,
  },
  {
    level: 3,
    ask: "What does ($id: ID!) after the operation name do?",
    choices: [
      "Declares a required variable $id of type ID",
      "Declares an optional field id",
      "Sets id to the value ID",
    ],
    answer: 0,
    source: QUERIES,
  },
  {
    level: 3,
    ask: "True or false: with variables you need a new query text for every playlist.",
    choices: ["True", "False"],
    answer: 1,
    source: QUERIES,
  },
  {
    level: 3,
    ask: 'True or false: fields can take arguments, like playlist(id: "p1").',
    choices: ["True", "False"],
    answer: 0,
    source: QUERIES,
  },

  // level 4: REST vs. GraphQL
  {
    level: 4,
    ask: "A GraphQL API is usually served...",
    choices: ["at one endpoint, like /graphql", "at one URL per resource", "at a new URL for every query"],
    answer: 0,
    source: "https://graphql.org/learn/serving-over-http/",
  },
  {
    level: 4,
    ask: "True or false: adding a new field breaks old queries.",
    choices: ["True", "False"],
    answer: 1,
    source: "https://graphql.org/faq/best-practices/",
  },
  {
    level: 4,
    ask: "What helps HTTP caching with GraphQL?",
    choices: ["GET for queries and a globally unique id", "Sending everything with POST", "A new endpoint per object"],
    answer: 0,
    source: "https://graphql.org/learn/caching/",
  },
  {
    level: 4,
    ask: "True or false: GraphQL and REST can co-exist.",
    choices: ["True", "False"],
    answer: 0,
    source: "https://graphql.org/faq/getting-started/",
  },

  // level 5: errors
  {
    level: 5,
    ask: "A query asks for a field that doesn't exist. What runs?",
    choices: ["Nothing, validation fails first", "Everything except that field", "Only that field"],
    answer: 0,
    source: VALIDATION,
  },
  {
    level: 5,
    ask: "A field fails while the query runs. What do you get?",
    choices: ["data with that field as null, plus errors", "Only errors", "An empty response"],
    answer: 0,
    source: RESPONSE,
  },
  {
    level: 5,
    ask: "True or false: an error can say in path which field failed.",
    choices: ["True", "False"],
    answer: 0,
    source: RESPONSE,
  },
  {
    level: 5,
    ask: "When is a query checked against the schema?",
    choices: ["Before it runs", "After it runs", "Only when it fails"],
    answer: 0,
    source: VALIDATION,
  },

  // level 6: mutations
  {
    level: 6,
    ask: "How does a mutation start?",
    choices: ["With the keyword mutation", "With the keyword query", "With POST"],
    answer: 0,
    source: MUTATIONS,
  },
  {
    level: 6,
    ask: "True or false: you choose the fields of a mutation's result like in a query.",
    choices: ["True", "False"],
    answer: 0,
    source: MUTATIONS,
  },
  {
    level: 6,
    ask: "Two mutation fields in one request run...",
    choices: ["one after the other", "at the same time", "in random order"],
    answer: 0,
    source: MUTATIONS,
  },
  {
    level: 6,
    ask: "Which one changes data?",
    choices: [
      'mutation { renamePlaylist(input: { playlistId: "p1", name: "New" }) { id } }',
      '{ playlist(id: "p1") { name } }',
      "{ playlists { id } }",
    ],
    answer: 0,
    source: MUTATIONS,
  },
];
