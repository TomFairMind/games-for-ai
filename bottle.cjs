#!/usr/bin/env node
const bottle = require("./bottle.js");
const [cmd, ...args] = process.argv.slice(2);
try {
  let out;
  if (!cmd || cmd === "help")
    out = {
      create: "make STENCIL F|W TARGET CAP",
      rules:
        "Grid 123/456/789. Use unique digits in ascending order. Stencil centered on 5 must include 5. F clips edges, W wraps. Target is the set of lit cells. Choose 1–9 turns. Only possible puzzles are accepted.",
      play: "CODE [one digit or stop]",
      duel: "compare WIN_CODE WIN_CODE",
      example: "make 24568 F 159 6",
    };
  else if (cmd === "make")
    out = bottle.read(
      bottle.make(args[0], args[1], args[2], Number(args[3] || 6)),
    );
  else if (cmd === "compare") out = bottle.compare(...args);
  else out = args.length ? bottle.move(cmd, args[0]) : bottle.read(cmd);
  console.log(JSON.stringify(out));
} catch (error) {
  console.log(JSON.stringify({ error: error.message }));
  process.exitCode = 1;
}
