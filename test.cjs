// Run with node test.cjs. No packages or network.
const { run, list } = require("./games.js");
const assert = require("node:assert/strict");
for (const { id, cap } of list) {
  const start = run(id);
  assert.equal(start.status, "playing");
  assert.equal(start.remaining, cap);
  assert.equal(run(id, 1, ["stop", "pick a"]).status, "stopped");
  assert.equal(run(id, 1, ["bogus"], 1).status, "limit");
  assert.equal(run(id, 1, ["bogus"]).invalid, true);
  assert.deepEqual(run(id, 1, Array(cap + 2).fill("?")).legal, []);
  assert.throws(() => run(id, 1, [], cap + 1));
}
for (let seed = 1; seed <= 150; seed++) {
  let p = run("pattern", seed);
  assert(p.target.length && p.target.length < 16);
  while (p.status === "playing") {
    const cell = p.target.find((c) => !p.ink.includes(c));
    assert(p.effects[cell].every((c) => p.target.includes(c)));
    p = run("pattern", seed, [...p.moves, "tap " + cell]);
  }
  assert.equal(p.status, "won");
  assert.deepEqual(p.ink, p.target);
  let f = run("ferry", seed);
  for (let i = 0; i < 3; i++) {
    const q = f.board;
    const matches = Object.keys(q.options).filter((key) => {
      const v = q.options[key];
      if (q.seal) return q.seal === v;
      if (q.guests) return q.guests.every((pair) => pair.includes(key));
      return (
        q.columns.every((h, j) => h === Math.max(v[j], v[j + 2])) &&
        q.rows.every((h, j) => h === Math.max(v[j * 2], v[j * 2 + 1]))
      );
    });
    assert.equal(matches.length, 1);
    f = run("ferry", seed, [...f.moves, "pick " + matches[0]]);
    assert.equal(f.last.ok, true);
    assert.equal(run("ferry", seed, f.moves, 6, "zh").last.ok, true);
  }
  assert.equal(f.status, "won");
  let m = run("museum", seed);
  while (m.status === "playing") {
    const q = m.board;
    const expected = [
      String(q.radius + 1),
      "Red",
      "Counterclockwise",
      "No",
      null,
      "1/2",
      "2.25",
      "Equal",
    ][q.exhibit];
    const key = Object.keys(q.options).find((k) =>
      expected ? q.options[k] === expected : q.options[k].includes("√2"),
    );
    m = run("museum", seed, [...m.moves, "pick " + key]);
  }
  assert.equal(m.status, "finished");
  assert.equal(m.score, 3);
  assert.equal(run("museum", seed, m.moves, 3, "zh").score, 3);
}
function* orders(pool, prefix = "") {
  if (!pool) {
    yield prefix;
    return;
  }
  for (const x of pool) yield* orders(pool.replace(x, ""), prefix + x);
}
let checked = 0;
for (let seed = 1; seed <= 12; seed++) {
  let wins = 0;
  const start = run("post", seed);
  for (const line of orders(start.envelopes)) {
    checked++;
    const end = run("post", seed, ["send " + line]);
    if (end.status === "won") {
      wins++;
      assert.equal(end.proof.at(-1), 1);
      assert.equal(run("post", seed, end.moves, 4, "zh").status, "won");
    }
  }
  assert.equal(wins, 1);
}
assert.deepEqual(run("post", 5, ["send ABECD"], 1).proof, [120, 48, 24, 6, 1]);
console.log(
  "Passed: " +
    checked +
    " mail orders across 12 stops, 150 seeds each for three other games, language, stop and limit checks.",
);

// A puzzle made and solved by two independent guests. Replay both and test handoff.
const B = require("./bottle.js");
const gift = B.make("24568", "F", "46789", 6);
let pos = B.read(gift);
for (const k of "123579") pos = B.move(pos.code, k);
assert.equal(pos.status, "won");
assert.equal(pos.lit, "46789");
assert.equal(pos.remaining, 0);
assert.throws(() => B.move(pos.code, "1"));
assert.throws(() => B.read(pos.code + "1"));
assert.equal(B.compare(pos.code, pos.code).winner, "tie");
const easy = B.make("5", "F", "1", 3);
assert.equal(B.compare(easy + "-1", easy + "-221").winner, "first");
assert.throws(() => B.compare(easy + "-1", pos.code));
assert.equal(B.move(easy, "stop").status, "stopped");
assert.equal(B.read(easy + "-222").status, "limit");
assert.throws(() => B.make("5", "F", "12", 1));
for (const bad of [
  "",
  "B1-55-F-5-1",
  "B1-15-H-5-1",
  "B1-5-F-0-1",
  "B1-5-F-1-3-11",
  "B1-5-F-1-1-2-extra",
])
  assert.throws(() => B.read(bad));
for (const edge of ["F", "W"])
  for (let mask = 1; mask < 512; mask++) {
    if (!(mask & 16)) continue;
    const stencil = [..."123456789"].filter((_, i) => mask & (1 << i)).join("");
    const code = B.make(stencil, edge, stencil, 1);
    assert.equal(B.move(code, "5").status, "won");
  }
console.log(
  "Passed: Bottle Lights handoff, challenge, stop, invalid codes and 512 stencil/edge pairs.",
);
