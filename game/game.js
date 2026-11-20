const API = "http://localhost:4000/graphql";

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
  } catch (err) {
    result.textContent = "Could not reach the API at " + API + "\nIs it running?\n\n" + err;
  }
});

const lines = [
  "Hi, I'm Hexa!",
  "Today you'll learn GraphQL with me.",
  "Type a query below and press Run.",
];
let line = 0;

document.getElementById("next").addEventListener("click", () => {
  line = (line + 1) % lines.length;
  document.getElementById("say").textContent = lines[line];
});
