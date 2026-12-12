import { AsyncLocalStorage } from "node:async_hooks";
import type { Plugin } from "graphql-yoga";

// counts the data lookups of one request, so the game can show what the resolvers did.
// only active when the request has the header "x-game-trace"

export type Lookup = { what: string; id?: string };

const lookups = new AsyncLocalStorage<Lookup[]>();

export function withTrace<T>(on: boolean, run: () => T): T {
  return on ? lookups.run([], run) : run();
}

export function logLookup(what: string, id?: string) {
  lookups.getStore()?.push(id ? { what, id } : { what });
}

// adds the list to the response under extensions.lookups
export const tracePlugin: Plugin = {
  onExecute() {
    return {
      onExecuteDone({ result, setResult }) {
        const list = lookups.getStore();
        if (!list || Symbol.asyncIterator in result) return;
        setResult({ ...result, extensions: { ...result.extensions, lookups: list } });
      },
    };
  },
};
