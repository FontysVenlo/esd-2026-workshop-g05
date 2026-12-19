import type { Result } from "./levels";

// one optional task per level, for everyone who is done before we present again.
// key = the level it belongs to (1 = level 1)

export type Bonus = {
  ask: string;
  start: string;
  variables?: string; // shows the variables box
  check: (result: Result, query: string) => boolean;
  done: string; // what hexa says when it works
  source: string;
};

const LEVEL_2_QUERY =
  "{\n  playlists {\n    name\n    tracks {\n      title\n      artist {\n        name\n      }\n    }\n  }\n}";

export const bonuses: Record<number, Bonus> = {
  1: {
    ask: "The menu only needs the names of all playlists. Ask for exactly that, nothing else.",
    start: "{\n  playlists {\n    id\n    name\n    tracks {\n      title\n    }\n  }\n}",
    check: (result) => {
      const playlists = result.data?.playlists;
      return (
        !result.errors &&
        Array.isArray(playlists) &&
        playlists.length === 2 &&
        playlists.every((p: object) => Object.keys(p).join() === "name")
      );
    },
    done: "Only names, nothing else. You get exactly the fields you ask for.",
    source: "https://graphql.org/learn/queries/",
  },
  2: {
    ask: "Who are you? Ask the playlist for its type: add the field __typename.",
    start: '{\n  playlist(id: "p1") {\n    name\n  }\n}',
    check: (result) => !result.errors && result.data?.playlist?.__typename === "Playlist",
    done: "__typename tells you the name of the object type. Handy when you don't know what comes back.",
    source: "https://graphql.org/learn/queries/",
  },
  3: {
    ask: "Get p1 and p2 in one request, without playlists. Tip: you can give a field a different name in the result.",
    start: '{\n  playlist(id: "p1") {\n    name\n  }\n}',
    check: (result, query) => {
      const names = Object.values(result.data ?? {}).map((value: any) => value?.name);
      return (
        !result.errors &&
        !/\bplaylists\b/.test(query) &&
        names.includes("Evening Coding") &&
        names.includes("Morning Walk")
      );
    },
    done: "Aliases! Same field twice, each with its own name in the result.",
    source: "https://graphql.org/learn/queries/",
  },
  4: {
    ask: "Move the fields of a track into a fragment and use it with ...",
    start: LEVEL_2_QUERY,
    check: (result, query) => !result.errors && /\bfragment\b/.test(query) && query.includes("...") && !!result.data,
    done: "A fragment is a field list you can reuse in many places.",
    source: "https://graphql.org/learn/queries/",
  },
  5: {
    ask: 'A third kind of error: run this with "limit": "ten". What comes back?',
    start:
      "query PlaylistDetails($id: ID!, $limit: Int!) {\n  playlist(id: $id) {\n    name\n    tracks(limit: $limit) {\n      title\n    }\n  }\n}",
    variables: '{\n  "id": "p1",\n  "limit": "ten"\n}',
    check: (result) => !!result.errors && !("data" in result),
    done: "No data at all. A variable of the wrong type is a request error, so nothing runs.",
    source: "https://graphql.org/learn/response/",
  },
  6: {
    ask: "Rename a playlist and get its track titles back in the same request.",
    start: 'mutation {\n  renamePlaylist(input: { playlistId: "p2", name: "Sunday Walk" }) {\n    id\n    name\n  }\n}',
    check: (result) => {
      const playlist = result.data?.renamePlaylist;
      return (
        !result.errors &&
        !!playlist?.name &&
        Array.isArray(playlist.tracks) &&
        playlist.tracks.every((t: any) => t.title)
      );
    },
    done: "You pick the fields of the result just like in a query, as deep as you want.",
    source: "https://graphql.org/learn/mutations/",
  },
};
