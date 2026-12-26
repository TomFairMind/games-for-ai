#!/usr/bin/env node
// A single replay, a single JSON response. No network or file writes.
const games = require("./games.js");
const [id, seed = "1", ...moves] = process.argv.slice(2);
try {
  if (!id || id === "list") console.log(JSON.stringify(games.list));
  else
    console.log(
      JSON.stringify(
        games.run(
          id,
          Number(seed),
          moves,
          process.env.GAME_LIMIT === undefined
            ? undefined
            : Number(process.env.GAME_LIMIT),
        ),
      ),
    );
} catch (error) {
  console.log(JSON.stringify({ error: error.message }));
  process.exitCode = 1;
}
