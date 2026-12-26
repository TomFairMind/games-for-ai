// Bottle Lights. Digits label cells in reading order. No executable content in a card.
(function (root) {
  "use strict";
  const digits = "123456789";
  function valid(s) {
    return (
      typeof s === "string" &&
      /^[1-9]{1,9}$/.test(s) &&
      [...new Set(s)].sort().join("") === s
    );
  }
  function mask(s) {
    return [...s].reduce((acc, k) => acc ^ (1 << (Number(k) - 1)), 0);
  }
  function cells(n) {
    return [...digits].filter((k) => n & (1 << (Number(k) - 1))).join("");
  }
  function shifts(stencil, edge) {
    return [...digits].map((_, i) => {
      let result = 0;
      for (const z of stencil) {
        let x = (i % 3) + ((z - 1) % 3) - 1,
          y = Math.floor(i / 3) + Math.floor((z - 1) / 3) - 1;
        if (edge === "W") {
          x = (x + 3) % 3;
          y = (y + 3) % 3;
        }
        if (x >= 0 && x < 3 && y >= 0 && y < 3) result ^= 1 << (x + 3 * y);
      }
      return result;
    });
  }
  // Taps commute and cancel in pairs. Every reachable board has a no-repeat solution.
  function best(flips, goal) {
    let min = Infinity;
    for (let i = 1; i < 512; i++) {
      let board = 0,
        n = 0;
      for (let j = 0; j < 9; j++)
        if (i & (1 << j)) {
          board ^= flips[j];
          n++;
        }
      if (board === goal && n < min) min = n;
    }
    return min;
  }
  function make(rule, edge, target, cap = 6) {
    if (
      !valid(rule) ||
      !rule.includes("5") ||
      !valid(target) ||
      !["F", "W"].includes(edge) ||
      !Number.isInteger(cap) ||
      cap < 1 ||
      cap > 9
    )
      throw Error("format");
    if (best(shifts(rule, edge), mask(target)) > cap)
      throw Error("unreachable");
    return ["B1", rule, edge, target, cap].join("-");
  }
  function read(code) {
    if (typeof code !== "string" || code.length > 40) throw Error("format");
    const [v, rule, edge, target, limit, taps = "", ...extra] = code.split("-");
    const cap = Number(limit),
      base = make(rule, edge, target, cap);
    if (
      v !== "B1" ||
      extra.length ||
      !/^[1-9]{0,9}$/.test(taps) ||
      taps.length > cap ||
      base + (taps ? "-" + taps : "") !== code
    )
      throw Error("format");
    const effects = shifts(rule, edge);
    let board = 0,
      won = false;
    for (const k of taps) {
      if (won) throw Error("finished");
      board ^= effects[k - 1];
      won = board === mask(target);
    }
    const status = won ? "won" : taps.length === cap ? "limit" : "playing";
    return {
      game: "bottle",
      code,
      base,
      rule,
      edge,
      target,
      cap,
      taps,
      lit: cells(board),
      remaining: cap - taps.length,
      status,
      goal: "Grid 123/456/789 starts dark. Match target exactly. Each tap flips all digits in its effects.",
      effects: Object.fromEntries(effects.map((v, i) => [i + 1, cells(v)])),
      legal: status === "playing" ? [...digits, "stop"] : [],
    };
  }
  function move(code, key) {
    const v = read(code);
    if (!v.legal.includes(key)) throw Error("illegal");
    if (key === "stop") return { ...v, status: "stopped", legal: [] };
    return read(v.base + "-" + v.taps + key);
  }
  function compare(left, right) {
    const a = read(left),
      b = read(right);
    if (a.base !== b.base || a.status !== "won" || b.status !== "won")
      throw Error("two-wins");
    return {
      first: a.taps.length,
      second: b.taps.length,
      winner:
        a.taps.length === b.taps.length
          ? "tie"
          : a.taps.length < b.taps.length
            ? "first"
            : "second",
    };
  }
  const bottle = { make, read, move, compare };
  if (typeof module !== "undefined" && module.exports) module.exports = bottle;
  else root.Bottle = bottle;
})(globalThis);
