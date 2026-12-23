import { presenter } from "./presenter";

// small chiptune sounds, all in public/sounds.
// quiet on purpose: everyone sits in the same room
export type Sound =
  | "ui-click"
  | "correct"
  | "wrong"
  | "hint"
  | "unlock"
  | "locked"
  | "level-complete"
  | "round-start"
  | "hit"
  | "block"
  | "ko"
  | "friends";

const VOLUME = 0.4;

const MUTED_KEY = "graphql-workshop:muted";

// off at the projector, on for everyone else, until someone clicks the button
const saved = localStorage.getItem(MUTED_KEY);
let muted = saved === null ? presenter : saved === "1";

export const isMuted = () => muted;

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(MUTED_KEY, value ? "1" : "0");
}

export function play(sound: Sound) {
  if (muted) return;
  const audio = new Audio(`/sounds/${sound}.wav`);
  audio.volume = VOLUME;
  // the browser only plays after the first click, that's fine
  audio.play().catch(() => {});
}

// hexa and resty have no real voice: a short blip every two letters, one of four at random
export function blip(who: "hexa" | "resty") {
  if (muted) return;
  const n = 1 + Math.floor(Math.random() * 4);
  const audio = new Audio(`/sounds/${who}-voice-${n}.wav`);
  audio.volume = VOLUME * 0.6;
  audio.play().catch(() => {});
}
