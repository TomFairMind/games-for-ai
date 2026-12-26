// A tiny non-model player: inspect only the public board and choose a move
// that reduces the mismatch. Run once, no loop across rounds.
const { run } = require("./games.js");
const seed = Number(process.argv[2] || 1);
let view = run("pattern", seed);
const trace = [];
while (view.status === "playing") {
  const wrong = (k) => view.target.includes(k) !== view.ink.includes(k);
  const improvement = (key) =>
    view.effects[key].reduce((n, c) => n + (wrong(c) ? 1 : -1), 0);
  const best = Object.keys(view.effects).sort(
    (a, b) => improvement(b) - improvement(a),
  )[0];
  const move = improvement(best) > 0 ? "tap " + best : "stop";
  view = run("pattern", seed, [...view.moves, move]);
  trace.push({ move, feedback: view.feedback, remaining: view.remaining });
}
console.log(
  JSON.stringify(
    {
      player: "local heuristic",
      seed,
      target: view.target,
      trace,
      status: view.status,
    },
    null,
    2,
  ),
);
