const API = "/graphql";

const query = document.getElementById("query");
const result = document.getElementById("result");

document.getElementById("run").addEventListener("click", async () => {
  result.textContent = "Loading...";
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query.value }),
    });
    const json = await res.json();
    result.textContent = JSON.stringify(json, null, 2);
    checkTask(json);
  } catch (err) {
    result.textContent = "Could not reach the API at " + API + "\nIs it running?\n\n" + err;
  }
});

const level = levels[0];

// progress survives a reload
const SAVE_KEY = "graphql-workshop";
let step = Number(localStorage.getItem(SAVE_KEY + ":step")) || 0;
if (step >= level.steps.length) step = 0;

function save() {
  localStorage.setItem(SAVE_KEY + ":step", step);
}

// hexa types her lines letter by letter
const say = document.getElementById("say");
let typing = null;

function type(text) {
  clearInterval(typing);
  let i = 0;
  say.textContent = "";
  typing = setInterval(() => {
    say.textContent += text[i++];
    if (i >= text.length) {
      clearInterval(typing);
      typing = null;
    }
  }, 30);
  say.dataset.full = text;
}

function finishTyping() {
  clearInterval(typing);
  typing = null;
  say.textContent = say.dataset.full;
}

function show() {
  save();
  const s = level.steps[step];
  if (s.type === "say") {
    type(s.text);
  } else if (s.type === "task") {
    query.value = s.start;
    type("Your turn!");
  }
}

function checkTask(json) {
  const s = level.steps[step];
  if (s.type !== "task") return;
  if (s.check(json)) {
    step++;
    show();
  } else {
    type(s.wrong);
  }
}

document.getElementById("next").addEventListener("click", () => {
  // first click only finishes the line
  if (typing) return finishTyping();
  // tasks are solved with Run, not skipped
  if (level.steps[step].type === "task") return;
  if (step < level.steps.length - 1) step++;
  show();
});

document.querySelector("h1").textContent = level.title;
show();
