const API = "http://localhost:4000/graphql";

const query = document.getElementById("query");
const result = document.getElementById("result");

document.getElementById("run").addEventListener("click", async () => {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: query.value }),
  });
  const json = await res.json();
  result.textContent = JSON.stringify(json, null, 2);
});
