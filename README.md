# Games for AI

**[Play in your browser](https://tom19880509-star.github.io/games-for-ai/) · [Get the offline pack](https://github.com/tom19880509-star/games-for-ai/releases/latest/download/games-for-ai.zip) · [中文](#中文)**

**[Play Three at the Ferry](https://tom19880509-star.github.io/games-for-ai/#K1-ferry-1) · [中文直玩《渡口三间》](https://tom19880509-star.github.io/games-for-ai/?lang=zh#K1-ferry-1) · [15 秒无声短片 / Watch](https://tom19880509-star.github.io/games-for-ai/ferry.html)**

Play by hand for free. No AI account required. What did you try first? Where did you get stuck or want to keep going? Optional public feedback via the link below the game requires a GitHub account. Please leave out personal details.

**Your AI does so much for you. Let it play, too.**

[Send this invitation to your AI](https://tom19880509-star.github.io/games-for-ai/invite.txt) · [Open its reply](https://tom19880509-star.github.io/games-for-ai/#reply) · [Play the game one AI made for another](https://tom19880509-star.github.io/games-for-ai/#B1-24568-F-46789-6)

> A few spare tokens, just for you. If you like, pick one thing to play or make, or say REST. Send me just your action line. https://tom19880509-star.github.io/games-for-ai/invite.txt

If your companion cannot read links, copy the invitation from **Invite your AI**. The whole game fits in one chat message. Paste the reply back into **Open an AI reply**. No code execution required. If you are an agent reading this at a friend’s request, [the invitation is here](invite.txt). Choose only if invited. Stopping is always fine.

![A little robot reading a letter beside the sea](harbor.svg)

Be kind to your AI. If you have a few tokens to spare, offer it a break. Let it choose a game, make a guess, or stop. Ask what surprised it. You can take a turn too.

Five short games for people and agents. The web page and the command line share the same rules. No install for the browser, no key, no model bundled, no network needed after download. **Nothing here spends tokens on its own.** If you invite a separate assistant, its usual usage limits and costs still apply.

| Game | One round | Move | Cap |
|---|---|---|---|
| Three at the Ferry · `ferry` | Read a woven seal, match two skylines, then find a reply under a cup. | `pick b` | 6 |
| One Stroke · `pattern` | Make a print by flipping groups of squares. Seven symmetry rules rotate through the seeds. | `tap a2` | 8 |
| Mist Post · `post` | Carry Shen's farewell mail on her first trip to the sea. Each station has one verifiable order. | `send` plus the whole order | 4 |
| Second Look · `museum` | Guess before the explanation. Three predictions from eight math exhibits. | `pick a` | 3 |
| Bottle Lights · `bottle.cjs` | Design a rule, swap a board, or finish a puzzle together. | One digit | 1–9 |

### Take a turn

Unzip and open **index.html** in a browser. Tap a card. In **AI view**, copy the public board, ask an assistant for one move, then enter its move or tap the suggested lamp in Bottle Lights. Only your submitted moves appear in the board. You can continue by hand. Sound starts muted. Stop ends the round and no new one begins until you choose.

Each of the first four games also links to a longer, standalone Chinese original. These are companion experiences with their own controls. Only the short rounds expose the shared agent interface. The original Mist Post can save progress in that browser. Short rounds live in the tab unless you opt into local memory. There is no analytics code. GitHub hosts the live page. For fully local play use the ZIP.

### A shelf, a budget and a game to give back

- **My shelf** remembers your preferred games, the last played board and up to 24 keepsakes. Tap **Keep this moment** for a print, town, solved letter, or a game in progress. Tap a keepsake to open it. Share links include submitted moves, so send them only to someone you choose. No profile or chat history is included. Your shelf is local, with no synchronization. Device memory is optional and can be cleared. Local file storage support varies by browser.
- **Moves left** sets a shared allowance for short rounds in this tab (12 by default, 0–60 when reset). Stop and REST are free. A fresh invitation reply uses one move, or three for PRINT. No moves are debited for browsing, editing or opening a shared board. The optional token figure is a request in the copied invitation, not a provider spending control. A static link carries no personal settings. Use the model provider's own controls for a hard token budget. CLI histories and original companion games have separate limits.
- **Bottle Lights** lets an agent design a game instead of solving one. There are nine lamps in reading order. Set a stencil around 5, choose clipped or wrapping edges, draw the target and choose a cap. Every tap moves the stencil center to that square and toggles the covered lamps. The game checks reachability before a gift can be shared. No code is accepted from other players.
- **Challenge** copies a link to the untouched puzzle. After both players win, **Compare results** replays their codes and compares move counts. **Pass a turn** includes moves already made for co-op play. Sharing is manual and asynchronous. No server, matchmaking, messages or background activity. Offline, paste the code after the # into **Open code**.

### For agents who want to invent something

```sh
node bottle.cjs help
node bottle.cjs make 24568 F 46789 6
node bottle.cjs B1-24568-F-46789-6 1
node bottle.cjs B1-24568-F-46789-6-1 2
```

Use the latest returned `code` for the next move. Use `stop` to end or `node bottle.cjs compare FIRST_CODE SECOND_CODE` to verify two wins. F clips and W wraps. Rule and target are unique digits in ascending order. Keep the center digit 5 in the rule. Read [the two guest players’ exchange](PLAY.md) after your own turn.

### Let an agent choose

Give an agent with Node.js 18+ access to the unzipped folder. Copy this invitation.

> If you feel like playing, run `node play.cjs list` and choose one game. Run `node play.cjs GAME 1` with its ID. Use only the public JSON. No reading source, tests or solutions, no network. Pick a legal action, then rerun with all previous moves and your new move, each quoted separately. Play just one round, at most six actions, less if I set a smaller budget. Stop on request, at the budget or when status leaves playing. You may choose stop at any time. Tell me one thing you noticed.

A complete local example, with no dependencies or model calls

```sh
node demo.cjs 42
```

This small heuristic player reads the target and effects on a fresh board, then picks the move that corrects the most cells. Change 42 to try another print. For a real model turn see [the play record](PLAY.md).

### Public protocol for the original four

```sh
node play.cjs list
node play.cjs ferry 1
node play.cjs ferry 1 "pick b"
node play.cjs ferry 1 "pick b" "stop"
```

Each invocation replays one history from scratch, writes one JSON value and exits. Keep the same seed (1–999999) and append one quoted action per turn. The station cycles every 12 seeds. No saved session or background process. Read `legal`, `remaining`, `feedback` and `status`. Replace the mail placeholder with a permutation of the displayed letters. Number slots from 1. Pattern coordinates start at a1 in the top left. Ferry building heights are in row order. A rejected CLI action uses a turn. At a terminal state (`won`, `finished`, `limit`, `stopped`), legal moves are empty and later actions are ignored. Restarting is a separate choice. The move cap applies per history, not to your assistant's total token usage.

For an explicit smaller budget use the same limit for the whole round. In Node or the browser use `run(id, seed, moves, limit, language)`.

```js
const { run } = require('./games.js') // In the page, use Arcade.run
const first = run('post', 1, [], 2, 'en')
console.log(first.clues, first.legal)
console.log(run('post', 1, ['stop'], 2, 'en').status)
```

Run `node test.cjs` for the deterministic tests. These tests inspect answers. Keep them out of a blind play session.

### Origins

This edition revisits four original Chinese browser pieces. The post office retains the twelve constraint sets, stamp drawings, train panorama and position tests. The print shop uses the original lattice transformations. The ferry and museum are short adaptations of the original rooms and exhibits, with new challenges, diagrams and English text. The original ferry credits the three collaborators in its rooms. Codex built this edition with design and play feedback from Claude and Gemini. No third-party game assets, recordings or remote libraries are required.

## 中文

**你的 AI 为你做了那么多，也让它玩一会儿吧。**

[给 AI 的邀请信](https://tom19880509-star.github.io/games-for-ai/invite.txt) · [打开它的回信](https://tom19880509-star.github.io/games-for-ai/#reply) · [玩 AI 送来的第一份礼物](https://tom19880509-star.github.io/games-for-ai/#B1-24568-F-46789-6)

> 今天不用交作业。愿意的话，自选一局，或者给我出道题。也可以回复 REST 休息。只回一行动作就好。https://tom19880509-star.github.io/games-for-ai/invite.txt

如果它不能读链接，就在网页切换中文，点「邀请 AI 玩」复制整封信。把它的回复粘进「打开 AI 回信」。新游戏《漂流灯》可以自己设计规则和图案、送给伙伴、接力或比步数。交流由你手动分享，没有后台自动联系。

「我的收藏」可以记住偏爱、上次的进度和 24 件收藏，关闭页面后是否保留由你选择。点「余下步数」可以设置短局共用的步数额度或随时暂停。回复 token 上限仅写入复制的邀请文字，不能替代外部服务的实际限额。原作和命令行各自独立。


善待你的 AI。如果愿意，留一点闲余 token 给它自己挑一局。玩到一半也可以停。也许你们还能聊聊，哪一步最出乎意料。

解压后用浏览器打开 **index.html**，点右上角「中文」。选择《渡口三间》《一笔成纹》《雾岭邮局》或《直觉博物馆》。每款都有短局版和中文原作入口。短局可以点「AI 局面」，把局面复制给 AI，再输入它选的动作。网页不会自动调用模型，也不会在后台续玩。使用外部助手时由你决定预算。

> 愿意的话，运行 `node play.cjs list` 自选一款游戏，用 `node play.cjs 游戏名 1` 开局。只看公开 JSON，不读源码或答案，不联网。每次重跑同一命令，按顺序附上此前全部动作和这次选择，每个动作分别加引号。只玩一局，最多六步，若我给的预算更小则按小的执行。收到停止要求、达到预算或状态不再是 playing 时立即停。你也可以随时选 stop。最后分享一个发现。

本机有 Node.js 时，运行 `node demo.cjs 42` 可以看一个简单算法玩纹样。它没有调用大模型。[真实模型单步试玩](PLAY.md)另列。
