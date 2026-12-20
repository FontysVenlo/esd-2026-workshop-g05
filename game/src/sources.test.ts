// every line that says something about GraphQL needs its source on graphql.org.
// lines that only tell the story (the case, jokes, "your turn") are marked with story: true.
// run: npm test (also part of npm run build)
import { test } from "node:test";
import assert from "node:assert/strict";
import { levels } from "./levels.ts";
import { bonuses } from "./bonuses.ts";
import { training } from "./trainingQuestions.ts";
import { holes } from "./golfHoles.ts";

const isGraphqlOrg = (source?: string) => !!source && source.startsWith("https://graphql.org/");

test("every hexa and resty line has a source or is marked as story", () => {
  const missing: string[] = [];
  for (const level of levels) {
    for (const step of level.steps) {
      if (step.type === "say" && !isGraphqlOrg(step.source) && !step.story) missing.push(`${level.title}: ${step.text}`);
      if (step.type === "task") {
        for (const hint of step.hints) {
          if (!isGraphqlOrg(hint.source) && !hint.story) missing.push(`${level.title}, hint: ${hint.say}`);
        }
      }
    }
  }
  assert.deepEqual(missing, []);
});

test("questions, quiz, cards and lookups name their source", () => {
  for (const level of levels) {
    for (const step of level.steps) {
      if (step.type === "question" || step.type === "quiz" || step.type === "card" || step.type === "lookups") {
        assert.ok(isGraphqlOrg(step.source), `${level.title}: ${"ask" in step ? step.ask : step.type}`);
      }
    }
  }
});

test("bonus tasks, training questions and golf holes name their source", () => {
  for (const bonus of Object.values(bonuses)) assert.ok(isGraphqlOrg(bonus.source), bonus.ask);
  for (const question of training) assert.ok(isGraphqlOrg(question.source), question.ask);
  for (const hole of holes) assert.ok(isGraphqlOrg(hole.source), hole.title);
});

test("a story line doesn't also claim a source", () => {
  for (const level of levels) {
    for (const step of level.steps) {
      if (step.type === "say" && step.story) assert.equal(step.source, undefined, step.text);
    }
  }
});
