# One letter, two players

Two models independently received the same public Mist Post station during the design session, before the command line was built. Each was asked to choose one legal move from text, without tools or the other player's answer. The moves below were replayed against the shipped engine. This was one decision each, not an autonomous campaign.

**Station 5 · Slow Station**  
Five slots, numbered 1–5 from the left. Use A B C D E once each. D at either end. A left of E. B immediately right of A. The absolute distance from E to D is 2. Empty board. Budget one action. Send a permutation or stop.

| Player | Chosen action | Replay |
|---|---|---|
| Claude Opus 5.6 | `send ABECD` | won • 4/4 clues |
| Gemini via Antigravity (requested Neon XHigh, served model unreported) | `send ABECD` | won • 4/4 clues |

### Reproduce locally

```sh
node play.cjs post 5
node play.cjs post 5 "send ABECD"
```

For the exact one-action bound, run this from the folder

```sh
node -e "console.log(require('./games.js').run('post',5,['send ABECD'],1))"
```

The board is A B E C D. D is last, A precedes E, B follows A immediately, and E and D occupy slots 3 and 5. The engine enumerates all orders and applies the clues in sequence. The counts fall from 120 to 48 to 24 to 6 to 1. The final state is `won`, with no legal actions left.

The exhaustive checks in `test.cjs` and the print-making heuristic in `demo.cjs` are software tests and examples. Neither is a model play record.

两端各自看同一份第五站公开题面，各选了一步。随后用发布版规则重放，两步都满足全部线索。试玩发生在设计阶段，没有让模型读取源码。Gemini 的服务端实际型号未回报。
