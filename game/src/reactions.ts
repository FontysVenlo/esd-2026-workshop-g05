import type { Mood, Result } from "./levels";

// hexa speaks up on her own when a run fails with one of the usual mistakes.
// "kind" is there so she says each of them only once per task
export type Reaction = { kind: string; say: string; mood: Mood; source: string };

const rules: { kind: string; match: RegExp; react: (m: RegExpMatchArray) => Omit<Reaction, "kind"> }[] = [
  {
    kind: "unknown-field",
    match: /Cannot query field "(\w+)" on type "(\w+)"/,
    react: ([, field, type]) => ({
      say: `${type} has no ${field}. Check the schema for the right name.`,
      mood: "think",
      source: "https://graphql.org/learn/validation/",
    }),
  },
  {
    kind: "no-subfields",
    match: /Field "(\w+)" of type "[^"]+" must have a selection of subfields/,
    react: ([, field]) => ({
      say: `${field} is an object. Tell me which of its fields you want, inside { }.`,
      mood: "explain",
      source: "https://graphql.org/learn/queries/",
    }),
  },
  {
    kind: "missing-variable",
    match: /Variable "\$(\w+)" has invalid value: Expected a value of non-null type/,
    react: ([, name]) => ({
      say: `You use $${name}, but it's missing in the variables below.`,
      mood: "point",
      source: "https://graphql.org/learn/queries/",
    }),
  },
  {
    kind: "limit",
    match: /limit must be an integer between (\d+) and (\d+)/,
    react: ([, min, max]) => ({
      say: `Our API only accepts ${min} to ${max}. The errors entry tells you what went wrong.`,
      mood: "explain",
      source: "https://graphql.org/learn/response/",
    }),
  },
];

export function reactTo(result: Result, alreadySaid: string[]): Reaction | null {
  for (const error of result.errors ?? []) {
    for (const rule of rules) {
      const m = error.message.match(rule.match);
      if (m && !alreadySaid.includes(rule.kind)) return { kind: rule.kind, ...rule.react(m) };
    }
  }
  return null;
}
