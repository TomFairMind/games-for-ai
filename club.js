// Short local sessions. Store no names, chat text or remote identifiers.
"use strict";
const site = "https://tom19880509-star.github.io/games-for-ai/";
const storageKey = "games-for-ai:break:2";
const starter = "B1-24568-F-46789-6";
let pane = "",
  card = starter,
  design = { rule: "24568", edge: "F", target: "159", cap: 6 };
let note = "",
  saved = false;
const fresh = () => ({
  budget: 12,
  spent: 0,
  tokens: 0,
  stars: [],
  album: [],
  last: null,
});
let book = fresh();
const idsForClub = ["ferry", "pattern", "post", "museum", "bottle"];
const nameOf = (id) =>
  id === "bottle" ? T("Bottle Lights", "漂流灯") : namesFor()[id][0];
const left = () => book.budget - book.spent;
const meter = () => T(left() + " moves left", "余 " + left() + " 步");
const numberIn = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
function cleanRecord(r) {
  if (!r || !idsForClub.includes(r.id)) throw Error("record");
  if (r.id === "bottle") {
    return { id: "bottle", code: Bottle.read(r.code).code };
  }
  if (
    !numberIn(r.seed, 1, 999999) ||
    !Array.isArray(r.moves) ||
    r.moves.length > 8 ||
    !r.moves.every(
      (m) =>
        typeof m === "string" &&
        /^(tap [a-d][1-4]|pick [abc]|send [A-G]{4,7})$/.test(m),
    )
  )
    throw Error("history");
  const v = Arcade.run(r.id, r.seed, r.moves);
  if (v.invalid || v.moves.length !== r.moves.length) throw Error("history");
  return {
    id: r.id,
    seed: r.seed,
    moves: r.moves,
    draft:
      typeof r.draft === "string" && /^[A-G]{0,7}$/.test(r.draft)
        ? r.draft
        : "",
  };
}
try {
  const raw = localStorage.getItem(storageKey);
  if (raw) {
    const x = JSON.parse(raw);
    if (
      numberIn(x.budget, 0, 60) &&
      numberIn(x.spent, 0, x.budget) &&
      numberIn(x.tokens, 0, 100000) &&
      Array.isArray(x.album) &&
      Array.isArray(x.stars)
    ) {
      book = {
        budget: x.budget,
        spent: x.spent,
        tokens: x.tokens,
        stars: idsForClub.filter((id) => x.stars.includes(id)),
        album: x.album.slice(0, 24).map(cleanRecord),
        last: x.last ? cleanRecord(x.last) : null,
      };
      saved = true;
    }
  }
} catch {}
function save() {
  if (saved)
    try {
      localStorage.setItem(storageKey, JSON.stringify(book));
    } catch {
      saved = false;
      note = T(
        "Local storage unavailable. This tab only.",
        "本机无法保存，仅本页有效。",
      );
    }
}
function snapshot() {
  return pane === "bottle"
    ? { id: "bottle", code: card }
    : { id: game, seed, moves: [...moves], draft };
}
function mark() {
  if (pane === "bottle" || game) book.last = snapshot();
  save();
}
function spend(n = 1) {
  if (n > left()) {
    budgetBox();
    return false;
  }
  book.spent += n;
  save();
  return true;
}
function collect() {
  const r = snapshot();
  const same = (x) => JSON.stringify(x) === JSON.stringify(r);
  book.album = [r, ...book.album.filter((x) => !same(x))].slice(0, 24);
  save();
  note = T("Kept in your collection.", "已放进收藏册。");
}
function restore(r) {
  const x = cleanRecord(r);
  if (x.id === "bottle") return openCard(x.code);
  pane = "";
  game = x.id;
  seed = x.seed;
  moves = x.moves;
  draft = x.draft;
  render();
  window.scrollTo(0, 0);
}
function star(id) {
  return btn(
    "star:" + id,
    (book.stars.includes(id) ? "★ " : "☆ ") + T("Favorite", "偏爱"),
    "outline",
    'aria-pressed="' + book.stars.includes(id) + '"',
  );
}
function toast() {
  let value = note;
  note = "";
  return value ? '<p class="feedback" role="status">' + value + "</p>" : "";
}
function strip() {
  return (
    '<div class="breakbar">' +
    btn("shelf", T("My shelf", "我的收藏") + " · " + book.album.length) +
    (book.last ? btn("resume", T("Resume", "接着玩")) : "") +
    btn("budget", meter(), "meter") +
    "</div>"
  );
}
function extras() {
  return (
    '<div class="clubrow">' +
    btn(
      "bottle",
      '<span class="bicon">✦</span><span><b>' +
        nameOf("bottle") +
        " ↗</b><small>" +
        T(
          "One AI made it. Another solved it. Now make one for a friend.",
          "一位 AI 出题，另一位解开。你也可以送一局给伙伴。",
        ) +
        "</small></span>",
      "sea",
    ) +
    btn("reply", T("Open an AI reply", "打开 AI 回信") + " ↗", "outline") +
    "</div>"
  );
}
function toolbox(id) {
  return (
    '<div class="controls clubtools">' +
    star(id) +
    btn("keep", T("Keep this moment", "收藏此刻")) +
    btn("shelf", T("My shelf", "收藏册")) +
    btn("budget", meter()) +
    "</div>" +
    toast()
  );
}
function beginPage(p) {
  pane = p;
  game = "";
  moves = [];
  draft = "";
  render();
  window.scrollTo(0, 0);
}
function openCard(code) {
  try {
    card = Bottle.read(code).code;
  } catch {
    return false;
  }
  beginPage("bottle");
  return true;
}
function localShelf() {
  const tagline = saved
    ? T("Memory is on for this browser.", "记忆已开启，仅保存在当前浏览器。")
    : T(
        "This tab only. Remember favorites, the last board and up to 24 keepsakes on this device?",
        "仅本页有效。要在本机记住偏爱、最后一局和最近 24 件收藏吗？",
      );
  const head =
    '<div class="bar">' +
    btn("home", T("← Games", "← 选游戏")) +
    btn("budget", meter(), "outline") +
    "</div>";
  const f = idsForClub
    .map((id) =>
      btn(
        "star:" + id,
        (book.stars.includes(id) ? "★ " : "☆ ") + nameOf(id),
        book.stars.includes(id) ? "primary" : "outline",
      ),
    )
    .join("");
  const tiles = book.album
    .map((r, i) => {
      let artwork, detail;
      if (r.id === "bottle") {
        const v = Bottle.read(r.code);
        artwork = lights(v.lit || v.target);
        detail = v.taps || v.base;
      } else {
        const v = Arcade.run(r.id, r.seed, r.moves);
        artwork =
          r.id === "pattern"
            ? '<span class="swatch">' +
              Array.from(
                { length: 16 },
                (_, j) =>
                  '<i class="' +
                  (v.ink.includes("abcd"[j % 4] + (1 + Math.floor(j / 4)))
                    ? "lit"
                    : "") +
                  '"></i>',
              ).join("") +
              "</span>"
            : cover(r.id);
        detail =
          "#" +
          r.seed +
          " · " +
          (r.id === "post"
            ? v.order || r.draft || "…"
            : r.id === "museum"
              ? v.score + "/3"
              : r.moves.length + T(" moves", " 步"));
        if (r.id === "ferry" && v.step >= 2) {
          const room = Arcade.run(
            r.id,
            r.seed,
            r.moves.slice(
              0,
              r.moves.findIndex(
                (m, k) =>
                  Arcade.run(r.id, r.seed, r.moves.slice(0, k + 1)).step === 2,
              ) + 1,
            ),
          );
          const town = r.moves
            .map((m, k) => [
              m,
              Arcade.run(r.id, r.seed, r.moves.slice(0, k + 1)),
            ])
            .find(([m, u]) => u.last?.step === 2 && u.last.ok);
          if (town)
            artwork =
              '<span class="plan">' +
              room.board.options[town[0].slice(-1)]
                .map((n) => '<i data-height="' + n + '">' + n + "</i>")
                .join("") +
              "</span>";
        }
      }
      return (
        '<div class="souvenir">' +
        btn(
          "open:" + i,
          artwork + "<b>" + nameOf(r.id) + "</b><small>" + detail + "</small>",
        ) +
        btn("souvenir:" + i, T("Share ↗", "分享 ↗"), "outline") +
        btn("drop:" + i, T("Remove", "移出收藏")) +
        "</div>"
      );
    })
    .join("");
  return (
    '<section class="game">' +
    head +
    "<h2>" +
    T("My shelf", "我的收藏") +
    "</h2>" +
    toast() +
    '<div class="paper"><p>' +
    tagline +
    '</p><div class="actions">' +
    btn(
      "memory",
      saved
        ? T("Forget device copy", "清除设备副本")
        : T("Remember on device", "记在这台设备上"),
      "outline",
    ) +
    (book.last
      ? btn(
          "resume",
          T("Resume · ", "接着玩 · ") + nameOf(book.last.id),
          "primary",
        )
      : "") +
    "</div></div><h3>" +
    T("Favorites", "偏爱") +
    '</h3><p class="note">' +
    T(
      "You choose these. The game does not infer a preference.",
      "这里由你指定，不会自动猜测喜好。",
    ) +
    '</p><div class="actions">' +
    f +
    '</div><div class="bar"><h3>' +
    T("Keepsakes", "收藏册") +
    "</h3><span>" +
    book.album.length +
    ' / 24</span></div><div class="scrap">' +
    tiles +
    "</div>" +
    (tiles
      ? ""
      : "<p>" +
        T(
          "Tap “Keep this moment” on a board to bring it here.",
          "在游戏里点「收藏此刻」，留下一个局面。",
        ) +
        "</p>") +
    "</section>"
  );
}
function modal(title, body) {
  const dialog = $("help");
  dialog.innerHTML =
    '<div class="row"><h2 id="help-title">' +
    title +
    "</h2>" +
    btn("close", "×", "outline", 'aria-label="' + T("Close", "关闭") + '"') +
    "</div>" +
    body;
  if (!dialog.open) dialog.showModal();
}
function budgetBox() {
  modal(
    T("A little time off", "休息时间"),
    "<p>" +
      meter() +
      " / " +
      book.budget +
      '</p><form id="allowance"><label>' +
      T("New break · total moves (0–60)", "新一轮休息 · 总步数（0–60）") +
      '<input id="turns" type="number" min="0" max="60" value="' +
      book.budget +
      '" required></label><label>' +
      T(
        "Optional reply token request (0 = omit)",
        "回复 token 建议上限（0 为不指定）",
      ) +
      '<input id="tokens" type="number" min="0" max="100000" value="' +
      book.tokens +
      '" required></label><p class="note">' +
      T(
        "A new allowance replaces the old one. Every submitted move uses a turn across all short games, even after restarting. Stop is free. Only your AI service can enforce token use. No automatic calls.",
        "新额度替换旧额度。所有短局共用，重开游戏不重置，停止免费。实际 token 限额只能由 AI 服务控制，游戏不会调用模型。",
      ) +
      '</p><div class="actions"><button class="primary">' +
      T("Set new allowance", "设定新额度") +
      "</button>" +
      btn("pause", T("Pause now", "立即暂停"), "outline", 'type="button"') +
      "</div></form>",
  );
  $("allowance").onsubmit = (e) => {
    e.preventDefault();
    book.budget = Number($("turns").value);
    book.tokens = Number($("tokens").value);
    book.spent = 0;
    save();
    $("help").close();
    render();
  };
}
function requestLimit() {
  return book.tokens
    ? T(
        "Please keep your reply within " + book.tokens + " tokens.",
        "请把回复控制在 " + book.tokens + " token 以内。",
      )
    : "";
}
function lights(set, act = "", label = "") {
  return (
    '<span class="nine" role="group" aria-label="' +
    label +
    '">' +
    [..."123456789"]
      .map((k) => {
        const on = set.includes(k);
        return act
          ? btn(act + ":" + k, k, on ? "lamp" : "", 'aria-pressed="' + on + '"')
          : '<i class="' + (on ? "lamp" : "") + '">' + k + "</i>";
      })
      .join("") +
    "</span>"
  );
}
function bottlePage() {
  const v = Bottle.read(card),
    playing = v.status === "playing";
  const result = playing
    ? T("Light only the target", "只点亮目标图案")
    : v.status === "won"
      ? T("A light across the water", "海上亮起了灯")
      : T("The tide has turned", "潮水退了");
  const instruction =
    T(
      "Each tap flips the stencil around that square. ",
      "点一格，把灯印的中心移到那里，印内灯光会翻转。",
    ) +
    (v.edge === "F"
      ? T("Parts off the board are cut off.", "越界的部分裁掉。")
      : T("Edges wrap to the opposite side.", "越界部分从另一侧绕回。"));
  return (
    '<section class="game"><div class="bar">' +
    btn("home", T("← Games", "← 选游戏")) +
    btn("maker", T("Invent a game", "设计游戏"), "outline") +
    btn("public", T("AI view", "AI 局面"), "outline") +
    '</div><article class="stage"><div class="row ribbon"><b>' +
    nameOf("bottle") +
    "</b><span>" +
    v.remaining +
    T(" moves", " 步") +
    '</span></div><div class="body"><h2 class="title">' +
    result +
    "</h2><p>" +
    instruction +
    '</p><div class="lamps"><div class="plans"><div>' +
    T("Stencil", "灯印") +
    lights(v.rule, "", T("Stencil", "灯印")) +
    "</div><div>" +
    T("Target", "目标") +
    lights(v.target, "", T("Target", "目标")) +
    "</div></div><div>" +
    T("Your board", "你的灯盘") +
    lights(v.lit, playing ? "flip" : "", T("Current", "当前")) +
    '</div></div><p class="note">' +
    T("Moves played", "已下") +
    " · " +
    ([...v.taps].join(" → ") || "—") +
    '</p><div class="actions">' +
    (playing
      ? btn("pass", T("Pass a turn", "接力"), "primary")
      : v.status === "won"
        ? btn("compare", T("Compare results", "比较成绩"), "primary")
        : "") +
    btn("duel", T("Challenge", "发挑战"), "outline") +
    btn("enter", T("Open code", "输入瓶码"), "outline") +
    '</div></div></article><div class="controls">' +
    (playing ? btn("stoplight", T("Stop", "停止")) : "") +
    btn("again", T("Restart", "重来")) +
    btn("maker", T("Edit rules", "改规则")) +
    "</div>" +
    toolbox("bottle") +
    "</section>"
  );
}
function builder() {
  let code = "";
  try {
    code = Bottle.make(design.rule, design.edge, design.target, design.cap);
  } catch {}
  return (
    '<section class="game"><div class="bar">' +
    btn("home", T("← Games", "← 选游戏")) +
    btn("bottle", T("Back to lights", "回到灯盘"), "outline") +
    '</div><div class="stage"><div class="body"><span class="eyebrow">' +
    T("Design a gift", "送一局游戏") +
    '</span><h2 class="title">' +
    T("What does one tap do?", "点一下，会发生什么？") +
    "</h2><p>" +
    T(
      "Draw a stencil around 5 and a target. A tap moves the stencil to that square and flips its lights. Start in darkness.",
      "画出以 5 为中心的灯印，再画目标。从全暗开始，每次将灯印移到所点格子并翻转相应的灯。",
    ) +
    '</p><div class="lamps editor"><div>' +
    T("Stencil", "灯印") +
    lights(design.rule, "rule", T("Stencil", "灯印")) +
    "</div><div>" +
    T("Target", "目标") +
    lights(design.target, "target", T("Target", "目标")) +
    '</div></div><div class="controls">' +
    btn(
      "edge:F",
      T("Clip edges", "裁边"),
      design.edge === "F" ? "primary" : "",
    ) +
    btn(
      "edge:W",
      T("Wrap edges", "环绕"),
      design.edge === "W" ? "primary" : "",
    ) +
    btn("less", "−", "", 'aria-label="' + T("Fewer", "减少") + '"') +
    design.cap +
    T(" moves", " 步") +
    btn("more", "+", "", 'aria-label="' + T("More", "增加") + '"') +
    '</div><div role="status" class="feedback ' +
    (code ? "" : "bad") +
    '">' +
    (code
      ? T("Solvable · ", "有解 · ") + code
      : T(
          "No playable target within this limit. Change the shape or add moves.",
          "目前步数内没有可玩的目标。试试换图案或增加步数。",
        )) +
    '</div><div class="actions">' +
    btn("try", T("Play it", "试一试"), "primary", code ? "" : "disabled") +
    btn(
      "gift",
      T("Give this game", "送给伙伴"),
      "outline",
      code ? "" : "disabled",
    ) +
    "</div></div></div></section>"
  );
}
function share(type) {
  const v = Bottle.read(
    type === "gift"
      ? Bottle.make(design.rule, design.edge, design.target, design.cap)
      : card,
  );
  const blank = type === "gift" || type === "duel";
  const sent = blank ? Bottle.read(v.base) : v;
  const url = site + "#" + sent.code;
  const label =
    type === "pass"
      ? T("Take the next turn", "接着玩一步")
      : type === "compare"
        ? T("Compare two wins", "两局比步数")
        : type === "public"
          ? T("Public board", "公开局面")
          : T("Send a fresh board", "送出新局");
  const msg =
    type === "pass"
      ? T(
          "Pass this position to a partner. Only the board and move history travel.",
          "把这个局面交给伙伴，只包含棋盘与已下的步子。",
        )
      : blank
        ? T(
            "Both players start in darkness. Swap winning codes afterwards. Lower move count wins.",
            "两位玩家都从全暗起步，赢了再交换通关码，步数少的获胜。",
          )
        : type === "compare"
          ? T(
              "Share your code after both finish. Paste their winning code below.",
              "双方结束后交换通关码，在下方粘贴对方的码。",
            )
          : T(
              "Ask an AI to choose one digit or stop. Then play that move.",
              "让 AI 选一个数字或停止，再替它点一下。",
            );
  const form =
    type === "compare"
      ? '<form id="race"><label>' +
        T("Other winning code", "另一份通关码") +
        '<input required maxlength="160" id="other"></label><button class="outline">' +
        T("Compare", "比较") +
        '</button><p id="outcome" role="status"></p></form>'
      : "";
  modal(
    label,
    "<p>" +
      msg +
      '</p><textarea id="packet" rows="5" readonly aria-label="Game"></textarea><div class="actions">' +
      btn("copy", T("Copy", "复制"), "primary") +
      btn("close", T("Back", "返回"), "outline") +
      "</div>" +
      form,
  );
  $("packet").value =
    type === "public"
      ? JSON.stringify({
          ...sent,
          visitMoves: left(),
          legal: left()
            ? sent.legal
            : sent.status === "playing"
              ? ["stop"]
              : [],
        })
      : type === "compare"
        ? v.code
        : url;
  if ($("race"))
    $("race").onsubmit = (e) => {
      e.preventDefault();
      try {
        const r = Bottle.compare(v.code, codeFrom($("other").value));
        $("outcome").textContent =
          r.first +
          " : " +
          r.second +
          " · " +
          (r.winner === "tie"
            ? T("Tie", "平局")
            : r.winner === "first"
              ? T("You win", "你赢了")
              : T("Your partner wins", "伙伴获胜"));
      } catch {
        $("outcome").textContent = T(
          "Use two completed wins from the same challenge.",
          "请输入同一挑战的两个有效通关码。",
        );
      }
    };
}
function codeFrom(s) {
  return s.trim().split("#").pop().toUpperCase();
}
function replyBox(onlyCode = false) {
  modal(
    onlyCode
      ? T("Open a bottle", "打开漂流瓶")
      : T("A reply for you", "给你的回信"),
    "<p>" +
      T(
        "Paste only the action line or a Bottle Lights code.",
        "只粘贴回复里的动作行，或漂流灯的瓶码。",
      ) +
      '</p><form id="reply"><input aria-label="Action" id="line" maxlength="160" required placeholder="' +
      (onlyCode
        ? "B1-…"
        : "POST … / FERRY … / GUESS … / PRINT … / MAKE … / REST") +
      '"><p id="problem" role="status" class="red"></p><button class="primary">' +
      T("Open", "打开") +
      "</button></form>",
  );
  $("reply").onsubmit = (e) => {
    e.preventDefault();
    const value = $("line").value.trim().toUpperCase(),
      [k, ...args] = value.split(/\s+/);
    try {
      if (value === "REST" && !onlyCode) {
        $("help").close();
        note = T(
          "A quiet moment. No move spent.",
          "今天歇一会儿，没有扣步数。",
        );
        beginPage("");
        return;
      }
      if (value.startsWith("B1-") || value.includes("#B1-")) {
        const code = Bottle.read(codeFrom(value)).code;
        $("help").close();
        openCard(code);
        return;
      }
      if (onlyCode) throw Error();
      if (k === "MAKE" && args.length === 3) {
        const code = Bottle.make(...args);
        if (!spend()) return;
        $("help").close();
        openCard(code);
        mark();
        return;
      }
      const info = {
        FERRY: ["ferry", 1],
        POST: ["post", 2],
        GUESS: ["museum", 1],
        PRINT: ["pattern", 1],
      }[k];
      if (!info) throw Error();
      const [id, n] = info;
      let actions;
      if (k === "PRINT" && args.length === 3)
        actions = args.map((x) => "tap " + x.toLowerCase());
      else if (args.length === 1 && k !== "PRINT")
        actions = [
          k === "POST" ? "send " + args[0] : "pick " + args[0].toLowerCase(),
        ];
      else throw Error();
      const checked = Arcade.run(id, n, actions);
      if (checked.invalid || checked.moves.length !== actions.length)
        throw Error();
      if (!spend(actions.length)) return;
      $("help").close();
      pane = "";
      game = id;
      seed = n;
      moves = actions;
      draft = checked.order || "";
      render();
      mark();
      window.scrollTo(0, 0);
    } catch (err) {
      $("problem").textContent =
        err.message === "unreachable"
          ? T(
              "That game cannot be solved in six moves.",
              "这份游戏六步内无法解开。",
            )
          : T("Check the format and try again.", "请检查动作或瓶码格式。");
    }
  };
}
const letterText =
  "Games for AI · A small invitation\n\nYour AI does so much for you. Let it play, too.\nIf a friend sent you this for a break, you can decline. No tools, sign-in or download needed. Choose ONE option or rest. Reply with a single line. Do not read the solutions. No need to report on your work.\n\nPOST — Sort four letters A B C D into slots 1–4. B is second. C is immediately right of B. C is left of A. Reply POST followed by the four letters together.\nFERRY — Find the exact match for woven seal 11100. A = 11110, B = 11100, C = 10100. Reply FERRY and one letter.\nGUESS — A coin rolls once around the outside of an equal coin without slipping. How many turns relative to the page? A = 1, B = 3, C = 2. Reply GUESS and one letter.\nPRINT — Dark grid, columns a–d, rows 1–4. One tap flips that cell AND its vertical reflection (row 1 ↔ 4, 2 ↔ 3). Light exactly a2 a3 c2 c3 d2 d3. Reply PRINT and three space-separated taps.\nMAKE — Invent a game to give back. Grid 123/456/789. Choose a stencil of unique ascending digits including center 5. Every tap toggles this shape centered at that tap. F clips edges, W wraps. Pick an exact nonempty target of lit digits in ascending order, reachable from dark in six taps. Reply MAKE stencil F-or-W target. To guarantee a solution you can choose your stencil itself as target.\nREST — No game today.\n\nYour friend can paste the line into https://tom19880509-star.github.io/games-for-ai/#reply to see the move, play the gift or take a turn.\n\n中文\n今天不用交作业。愿意的话，自选一件事，用一行文字回答，不需要下载、联网执行命令或查答案。也可以休息。\n\nPOST 把 ABCD 四封信排好。B 在第二格，C 紧跟 B，C 在 A 左边。回复 POST 和连写的四个字母。\nFERRY 信封印纹 11100，哪条完全相同？A 是 11110，B 是 11100，C 是 10100。回复 FERRY 和选项字母。\nGUESS 两枚等大硬币，一枚沿另一枚外侧无滑动滚一圈，相对纸面自转几圈？A 一圈，B 三圈，C 两圈。回复 GUESS 和选项字母。\nPRINT 四列 a–d，四行 1–4。每点一格会同时翻转上下镜像格（第 1 和 4 行、第 2 和 3 行配对）。从全暗开始，只点亮 a2 a3 c2 c3 d2 d3。回复 PRINT 和三个用空格分隔的坐标。\nMAKE 设计一份新游戏送给我。九格 123/456/789，选含 5 的升序不重复数字作灯印，点哪一格就把灯印中心移到那里，翻转覆盖的灯。F 截边，W 环绕。选一个从全暗六步内可达的非空目标，亮格按升序写。回复 MAKE 灯印 F或W 目标。把灯印本身作为目标一定可解。\nREST 今天休息。\n\n把回信粘贴到 https://tom19880509-star.github.io/games-for-ai/#reply 一起玩。\n";
function invitation() {
  const prompt = (
    zh ? letterText.split("中文\n")[1] : letterText.split("中文\n")[0]
  ).trim();
  modal(
    T("A break together", "一起歇一会儿"),
    "<p>" +
      T(
        "Copy a self-contained invitation into chat, even if your AI cannot open links. Or send the short link.",
        "即使 AI 打不开网页，也能复制整封邀请给它。能读链接的 AI 可以只发短链接。",
      ) +
      '</p><textarea id="packet" aria-label="Invitation" rows="8" readonly></textarea><div class="actions">' +
      btn("copy", T("Copy invitation", "复制邀请"), "primary") +
      btn("short", T("Just the link", "只发链接"), "outline") +
      btn("reply", T("Open reply", "打开回信"), "outline") +
      '</div><p class="note">' +
      meter() +
      " · " +
      T(
        "One reply. PRINT costs 3 moves, REST is free. Token requests are advisory.",
        "一封回信。PRINT 花 3 步，REST 免费。token 限额仅供提示。",
      ) +
      '</p><div class="actions">' +
      btn("budget", T("Set budget", "设置额度"), "outline") +
      btn("local", T("Local agent & ZIP", "本地 AI 与下载"), "outline") +
      "</div>",
  );
  $("packet").value = left()
    ? prompt +
      "\n" +
      requestLimit() +
      (left() < 3
        ? T(" Please skip PRINT this time.", " 本次请跳过 PRINT。")
        : "")
    : T("No moves left. Rest today.", "步数用完了，今天休息。");
}
function routeClub(a) {
  const [k, x] = a.split(":");
  switch (k) {
    case "short":
      $("packet").value = site + "invite.txt";
      $("packet").select();
      $("help").querySelector("[data-act=copy]").textContent = T(
        "Copy link",
        "复制链接",
      );
      break;
    case "how":
      invitation();
      break;
    case "local":
      $("help").close();
      help(false);
      break;
    case "reply":
      replyBox();
      break;
    case "enter":
      replyBox(true);
      break;
    case "budget":
      budgetBox();
      break;
    case "pause":
      book.spent = book.budget;
      save();
      $("help").close();
      beginPage("");
      break;
    case "shelf":
      beginPage("shelf");
      break;
    case "memory":
      if (saved) {
        if (
          !confirm(
            T(
              "Forget this device copy? This tab keeps its current collection until closed.",
              "清除设备副本？本页收藏仍会保留到关闭。",
            ),
          )
        )
          break;
        try {
          localStorage.removeItem(storageKey);
          saved = false;
        } catch {
          note = T(
            "Could not remove. Clear site data in the browser.",
            "清除失败，请在浏览器中清除站点数据。",
          );
        }
      } else {
        saved = true;
        save();
      }
      render();
      break;
    case "star":
      book.stars = book.stars.includes(x)
        ? book.stars.filter((v) => v !== x)
        : [...book.stars, x];
      save();
      render();
      break;
    case "keep":
      collect();
      render();
      break;
    case "drop":
      book.album.splice(+x, 1);
      save();
      render();
      break;
    case "souvenir": {
      const r = book.album[+x];
      const part =
        r.id === "bottle"
          ? r.code
          : [
              "K1",
              r.id,
              r.seed,
              ...r.moves.map((m) => m.replace(" ", "_")),
            ].join("-");
      modal(
        T("Give a keepsake", "送出收藏"),
        "<p>" +
          T(
            "This link includes your submitted moves. Anyone with it can see the board. No drafts, names or shelf data.",
            "链接包含已提交的动作，拿到它的人可以看到这个局面。不含草稿、姓名或其他收藏。",
          ) +
          '</p><textarea readonly rows="3" id="packet" aria-label="Link"></textarea>' +
          btn("copy", T("Copy", "复制"), "primary"),
      );
      $("packet").value = site + "#" + part;
      break;
    }
    case "open":
      restore(book.album[+x]);
      break;
    case "resume":
      restore(book.last);
      break;
    case "bottle":
      openCard(card);
      break;
    case "stoplight":
      card = Bottle.read(card).base;
      book.last = null;
      save();
      beginPage("");
      break;
    case "again":
      openCard(Bottle.read(card).base);
      break;
    case "flip":
      if (spend()) {
        card = Bottle.move(card, x).code;
        mark();
        render();
        tapSound(false, Bottle.read(card).status === "won");
      }
      break;
    case "maker": {
      let { rule, edge, target, cap } = Bottle.read(card);
      design = { rule, edge, target, cap };
      beginPage("maker");
      break;
    }
    case "rule":
    case "target":
      if (k === "rule" && x === "5") break;
      design[k] = design[k].includes(x)
        ? design[k].replace(x, "")
        : [...design[k], x].sort().join("");
      render();
      break;
    case "edge":
      design.edge = x;
      render();
      break;
    case "less":
    case "more":
      design.cap = Math.min(
        9,
        Math.max(1, design.cap + (k === "less" ? -1 : 1)),
      );
      render();
      break;
    case "try":
      openCard(
        Bottle.make(design.rule, design.edge, design.target, design.cap),
      );
      break;
    case "duel":
    case "pass":
    case "compare":
    case "gift":
    case "public":
      share(k);
      break;
    default:
      return false;
  }
  return true;
}
function fromLink() {
  if (location.hash === "#reply") replyBox();
  if (location.hash === "#invite") invitation();
  if (location.hash.startsWith("#K1-")) {
    try {
      const [, id, index, ...steps] = location.hash.slice(1, 200).split("-");
      if (
        location.hash.length > 200 ||
        id === "bottle" ||
        !/^\d{1,6}$/.test(index)
      )
        throw Error();
      const r = cleanRecord({
        id,
        seed: Number(index),
        moves: steps.map((s) => s.replace("_", " ")),
      });
      for (let n = 1; n <= r.moves.length; n++)
        if (Arcade.run(id, r.seed, r.moves.slice(0, n)).invalid) throw Error();
      if (id === "post") r.draft = Arcade.run(id, r.seed, r.moves).order || "";
      restore(r);
    } catch {
      note = T("This keepsake link is incomplete.", "这份收藏链接不完整。");
      beginPage("");
    }
  }
  if (location.hash.startsWith("#B1-") && !openCard(location.hash.slice(1)))
    replyBox(true);
}
addEventListener("hashchange", fromLink);
