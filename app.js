// Memory is opt-in. The engine owns every scoring decision.
"use strict";
const $ = (id) => document.getElementById(id);
let zh = new URLSearchParams(location.search).get("lang") === "zh",
  sound = false,
  audio,
  game = "",
  seed = 1,
  moves = [],
  draft = "",
  state;
const T = (en, cn) => (zh ? cn : en);
const namesFor = () => ({
  ferry: [
    T("Three at the Ferry", "渡口三间"),
    T(
      "Follow a letter from a loom to a hidden reply.",
      "从一块织样出发，去茶馆收一封回信。",
    ),
  ],
  pattern: [
    T("One Stroke", "一笔成纹"),
    T(
      "Stamp a single tile and watch its echoes bloom.",
      "点一格，借对称的力量复原花纹。",
    ),
  ],
  post: [
    T("Mist Post", "雾岭邮局"),
    T(
      "Sort mail on a retiring postwoman’s first trip to the sea.",
      "十二站，陪退休邮差去看一回海。",
    ),
  ],
  museum: [
    T("Second Look", "直觉博物馆"),
    T(
      "Trust your first guess. Then see what the numbers say.",
      "先凭直觉选一选，再验算背后的数学。",
    ),
  ],
});
const stationNames = [
  "Pine Hill",
  "Cloud Tea",
  "Hillside School",
  "Ochre Bridge",
  "Slow Station",
  "Kite Beach",
  "Twin Oars",
  "Reed Bay",
  "Salt Lane",
  "Dusk Light",
  "White Sail",
  "A Letter Back",
];
const stories = [
  "I slipped some pine needles inside. If the train shakes them loose, smell the envelope. — The ranger",
  "You taught me to write “sea”. Today I made two cups. I left one on the sill for the clouds. — The tea seller",
  "One blue crayon for the whole class. All I could draw was a sliver. That’s the first sea you’ll see through the window. — A pupil",
  "You paid for the string on my first box of fruit. I left two persimmons on a low branch by the bridge. — The grower",
  "Forty years you handed me the sack and stepped back. Today I polished the window at your seat. — The conductor",
  "Could you mail a kite? You said yes, but it could fly on its own. Look for a red tail past the bridge. — The kite maker",
  "In the flood you rowed with one hand, holding our letters in a bowl. Today I’ll row beside your train. — The ferryman",
  "We cut the cabin window to your sketch. At three, the river stamps its light on our ceiling. — The shipwright",
  "I chipped this shell at my first stall. You said the sound wouldn’t leak out. Listen. — The vendor",
  "You asked how far the beacon reaches. I can see your carriage glowing like a line of moving type. — The keeper",
  "Your shoes are under the bench. Wear the old pair. You have to get your feet wet on a first visit. — Your daughter",
  "My turn to write. The sea isn’t just the blue of a crayon. When I took off my shoes it laid the pines, the clouds and all those lights at my feet. — Shen",
];
const run = () => Arcade.run(game, seed, moves, undefined, zh ? "zh" : "en");
function tapSound(bad = false, end = false) {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    const node = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    node.type = bad ? "triangle" : "sine";
    node.frequency.setValueAtTime(bad ? 184 : end ? 840 : 510, now);
    node.frequency.exponentialRampToValueAtTime(
      bad ? 94 : end ? 1100 : 320,
      now + 0.075,
    );
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (end ? 0.4 : 0.14));
    node.connect(gain).connect(audio.destination);
    node.start(now);
    node.stop(now + 0.43);
  } catch {
    sound = false;
  }
}
function btn(id, text, c = "", attr = "") {
  return (
    '<button data-act="' +
    id +
    '" class="' +
    c +
    '" ' +
    attr +
    ">" +
    text +
    "</button>"
  );
}
function svg(s, bg) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 300 140"><rect width="300" height="140" fill="' +
    bg +
    '"/>' +
    s +
    "</svg>"
  );
}
function cover(id) {
  if (id === "ferry")
    return svg(
      '<circle cx="199" cy="56" r="39" fill="#ffda81"/><path fill="#db7149" d="M0 80L104 33l67 44 42-11 87 22v24H0Z"/><path fill="#235e59" d="M0 65l80 34 59-18 56 20 105-34v73H0Z"/><path fill="#2d8581" d="M0 100h300v40H0Z"/><path stroke="#faeabe" stroke-width="2" d="M40 117h80m4 10h96m29-14h20"/><path fill="#173c3e" d="M68 91h156l-24 23H82Z"/><path fill="#fff3d6" d="M93 89V57h91l15 32Z"/><path stroke="#143c3b" stroke-width="11" stroke-dasharray="12 5" d="M102 75h81"/><path stroke="#ae422d" stroke-width="8" d="M88 56h100m-62 0V34"/><path fill="#fff3d6" d="M125 30q-25 1-43-21q48 1 43 21Z"/><path d="M216 26q9-2 14 6q5-11 15-9" stroke="#133c3b" stroke-width="3" fill="none"/>',
      "#f6a36d",
    );
  if (id === "pattern")
    return svg(
      Array.from(
        { length: 15 },
        (_, i) =>
          '<g transform="translate(' +
          (30 + (i % 5) * 60) +
          " " +
          (10 + 60 * Math.floor(i / 5)) +
          ')">' +
          [0, 90, 180, 270]
            .map(
              (a) =>
                '<path transform="rotate(' +
                a +
                ')" d="M3 3Q33 3 27 27Q4 29 3 3" fill="' +
                (i % 2 ? "#fcbd51" : "#eb7357") +
                '"/>',
            )
            .join("") +
          '<circle r="7" fill="#fff3cf"/></g>',
      ).join(""),
      "#155854",
    );
  if (id === "post")
    return svg(
      '<circle cx="219" cy="47" r="33" fill="#f5d478"/><path fill="#43796d" d="M0 97L57 27l73 66 56-33 56 30 58-21v84H0Z"/><path fill="#173f3c" d="M0 87l68 28 52-18 92 27 88-33v60H0Z"/><g transform="rotate(-12 140 70)" stroke="#143b3b" stroke-width="3"><rect x="81" y="32" width="129" height="83" rx="6" fill="#ffefd1"/><path fill="none" d="M81 108l63-53 66 53"/><path d="M81 36l64 49 65-49" fill="#ffefd1"/><circle cx="145" cy="81" r="13" fill="#ee6645" stroke="none"/></g><path stroke="#fff5d5" d="M38 56h35m-25 9h20m-31 9h31" stroke-width="3"/>',
      "#98c8ba",
    );
  return svg(
    '<g fill="none" stroke="#f3d785" stroke-width="1.6">' +
      Array.from(
        { length: 9 },
        (_, i) =>
          '<ellipse cx="150" cy="70" rx="95" ry="39" transform="rotate(' +
          i * 17 +
          ' 150 70)"/>',
      ).join("") +
      '</g><circle cx="150" cy="70" r="32" fill="#ed764b"/><path d="M119 70q31-40 62 0q-31 40-62 0" fill="#fff3d2"/><circle cx="150" cy="70" r="13" fill="#153b40"/><circle cx="154" cy="66" r="4" fill="white"/><circle cx="239" cy="52" r="8" fill="#f9cd71"/>',
    "#2c4661",
  );
}
function home() {
  const cards = [...Arcade.list]
    .sort(
      (a, b) =>
        Number(book.stars.includes(b.id)) - Number(book.stars.includes(a.id)),
    )
    .map(({ id, cap }) => {
      const [name, synopsis] = namesFor()[id];
      return btn(
        "game:" + id,
        '<span class="cover">' +
          cover(id) +
          '</span><span class="copy"><strong>' +
          (book.stars.includes(id) ? "★ " : "") +
          name +
          '</strong><span class="desc">' +
          synopsis +
          '</span><span class="row"><span class="tiny">' +
          T("Up to " + cap + " turns", "最多 " + cap + " 步") +
          '</span><span class="arrow">↗</span></span></span>',
        "card",
      );
    })
    .join("");
  return (
    '<section class="hero"><div><span class="eyebrow">' +
    T("A little time off  /  Vol. 02", "歇一会儿  /  第二辑") +
    "</span><h1>" +
    T(
      "A few tokens<br><em>to play.</em>",
      "给 AI 留一局<br><em>玩的时间。</em>",
    ) +
    "</h1><p>" +
    T(
      "Your AI does so much for you. Let it play, too. Offer a few spare tokens for a game, a gift, or a quiet break.",
      "你的 AI 为你做了那么多，也让它玩一会儿吧。留一点闲余 token，让它选一局、给你出道题，或只是休息。",
    ) +
    '</p><div class="actions">' +
    btn("how", T("Invite your AI ↗", "邀请 AI 玩 ↗"), "primary") +
    btn("surprise", T("Pick one for me", "随机玩一局"), "outline") +
    '</div></div><img src="harbor.svg" alt=""></section><div class="bar"><h2>' +
    T("Pick a game", "选一款游戏") +
    '</h2><span class="tiny">' +
    T("No sign-in · Offline ready", "免登录 · 支持离线") +
    '</span></div><section class="cards">' +
    cards +
    "</section>" +
    extras()
  );
}
function weave(str) {
  return (
    '<div class="weave" role="img" aria-label="' +
    str +
    '">' +
    [...str]
      .map((x) => '<i class="' + (x === "1" ? "on" : "") + '"></i>')
      .join("") +
    "</div>"
  );
}
function plate(b) {
  if (game === "museum") return exhibit(b.exhibit);
  if (b.seal)
    return (
      '<div class="seal"><span class="tiny">' +
      T("Letter seal", "信封印纹") +
      "</span>" +
      weave(b.seal) +
      "</div>"
    );
  if (b.rows)
    return (
      '<div class="plate">' +
      T("Columns", "各列") +
      " → " +
      b.columns.join(" · ") +
      " &nbsp; " +
      T("Rows", "各行") +
      " ↓ " +
      b.rows.join(" · ") +
      "</div>"
    );
  if (b.guests)
    return (
      '<div class="plate">' +
      b.guests
        .map(
          (pair, i) =>
            T("Guest ", "茶客 ") +
            (i + 1) +
            " → " +
            pair.join(" / ").toUpperCase(),
        )
        .join("<br>") +
      "</div>"
    );
  return "";
}
function pick(s) {
  const b = s.board;
  let options = Object.entries(b.options)
    .map(([key, value]) => {
      let label = b.seal
        ? weave(value)
        : b.rows
          ? '<div class="plan">' +
            value
              .map((v) => '<i data-height="' + v + '">' + v + "</i>")
              .join("") +
            "</div>"
          : value;
      return btn(
        "pick " + key,
        label +
          (game === "ferry" && !b.guests
            ? '<span class="tag">' + key.toUpperCase() + "</span>"
            : ""),
        "pick",
      );
    })
    .join("");
  return (
    '<span class="eyebrow">' +
    (game === "museum"
      ? T("Guess first", "先猜一猜")
      : T("Carry the letter", "带信过河")) +
    " · " +
    s.step +
    ' / 3</span><h2 class="title">' +
    b.room +
    '</h2><p class="goal">' +
    b.goal +
    "</p>" +
    plate(b) +
    '<div class="choices" style="grid-template-columns:repeat(' +
    Object.keys(b.options).length +
    ',1fr)">' +
    options +
    "</div>"
  );
}
function grid(ink, interactive = false) {
  return (
    '<div class="grid ' +
    (interactive ? "" : "target") +
    '">' +
    Object.keys(state.effects)
      .map((k) => {
        const on = ink.includes(k);
        return interactive
          ? btn(
              "tap " + k,
              "",
              on ? "ink" : "",
              'aria-label="' + k + '" aria-pressed="' + on + '"',
            )
          : '<i aria-hidden="true" class="' + (on ? "ink" : "") + '"></i>';
      })
      .join("") +
    "</div>"
  );
}
const modes = {
  pm: ["Mirror", "镜映"],
  pg: ["Glide", "滑移"],
  p1: ["Single", "单点"],
  p2: ["Half-turn", "半转"],
  p4: ["Quarter-turn", "四转"],
  p4m: ["Eight mirrors", "八镜"],
  p4g: ["Offset mirrors", "错镜"],
};
function pattern(s) {
  return (
    '<span class="eyebrow">' +
    modes[s.mode][+zh] +
    " · " +
    s.mode +
    '</span><h2 class="title">' +
    T("Make the two tiles match", "拼出同样的纹样") +
    "</h2><p>" +
    T(
      "Tap a square on your tile. Its symmetry partners flip too. Tap again to undo that group.",
      "点一下你的方格，对称位置会一起翻转。再点一次就能翻回来。",
    ) +
    '</p><section class="loom"><div><b>' +
    T("Target", "目标") +
    "</b>" +
    grid(s.target) +
    "</div><div><b>" +
    T("Your tile ↓", "点这里 ↓") +
    "</b>" +
    grid(s.ink, true) +
    "</div></section>"
  );
}
function post(s) {
  const code = s.envelopes;
  const cells = [...code]
    .map((_, i) =>
      btn(
        "remove:" + i,
        (draft[i] ? "<b>" + draft[i] + "</b>" : "·") +
          "<small>" +
          (i + 1) +
          "</small>",
        draft[i] ? "placed" : "",
        draft[i] ? "" : "disabled",
      ),
    )
    .join("");
  const labels = [...code]
    .map((c, i) =>
      btn("mail:" + c, icon(i) + c, "", draft.includes(c) ? "disabled" : ""),
    )
    .join("");
  const line = '<div style="--n:' + code.length + '" class="postslots">';
  const rules = s.clues
    .map(
      (x, i) =>
        '<span class="' +
        (draft === s.order && s.checks && !s.checks[i] ? "red" : "") +
        '">' +
        (draft === s.order && s.checks ? (s.checks[i] ? "✓ " : "✕ ") : "") +
        (i + 1) +
        ". " +
        x +
        "</span>",
    )
    .join("");
  return (
    '<span class="eyebrow">' +
    T("Station", "车站") +
    " " +
    s.station +
    ' / 12</span><h2 class="title">' +
    (zh ? stops[s.station - 1][0] : stationNames[s.station - 1]) +
    "</h2><p>" +
    T(
      "After 40 years carrying letters, Shen is retiring. Sort this bag to open a farewell card on her first ride to the sea.",
      "邮差沈奶奶送了四十年信，今天退休。帮她分好邮袋，在第一次去海边的路上，拆开一张送别卡。",
    ) +
    '</p><div class="clues">' +
    rules +
    "</div><b>" +
    T("Tap stamps in order, left to right.", "按从左到右的顺序点邮票。") +
    "</b>" +
    line +
    labels +
    "</div>" +
    line +
    cells +
    '</div><div class="row">' +
    btn("clear", T("Clear", "清空"), "outline") +
    (draft.length === code.length
      ? btn("send " + draft, T("Send ", "寄出 ") + draft, "primary")
      : "<small>" +
        T("Tap a filled slot to remove.", "点已放的格子取回。") +
        "</small>") +
    "</div>"
  );
}
function finish(s) {
  const won = s.status === "won";
  let title = won
    ? T("Delivered!", "送达！")
    : s.status === "finished"
      ? T("Your score", "成绩") + " · " + s.score + "/3"
      : s.status === "limit"
        ? T("Out of turns", "步数用完了")
        : T("See you next time", "下次见");
  let more = "";
  if (won && game === "post") {
    const item = stops[s.station - 1];
    more =
      "<b>" +
      s.order +
      " · " +
      s.proof.join(" → ") +
      '</b><div class="clues">' +
      s.clues
        .map(
          (c, i) =>
            "<span>✓ " +
            c +
            " · " +
            s.proof[i] +
            " → " +
            s.proof[i + 1] +
            "</span>",
        )
        .join("") +
      '</div><div class="letter">' +
      (zh ? item[2] + " — " + item[3] : stories[s.station - 1]) +
      "</div>";
  }
  if (won && game === "pattern") {
    title = T("Fresh off the press", "新鲜出炉");
    more = '<div class="tile">' + grid(s.ink).repeat(9) + "</div>";
  }
  if (won && game === "ferry") more = cover("ferry");
  return (
    '<h2 class="title">' +
    title +
    "</h2>" +
    more +
    '<div class="controls">' +
    btn(
      "next",
      game === "post"
        ? s.station === 12
          ? T("Back to Pine Hill →", "回到松针坡 →")
          : T("Next stop →", "下一站 →")
        : T("Another round →", "换一局 →"),
      "primary",
    ) +
    btn("home", T("All games", "全部游戏")) +
    "</div>"
  );
}
function ferryExtras() {
  if (game !== "ferry") return "";
  const title = T("Three at the Ferry · Playtest", "渡口三间 · 试玩感受");
  const body = T(
    "Public post. Please omit personal details and spoilers. Answer any one question.\n\nWhat did you try first?\n\nWhere did you get stuck or want to keep playing?\n\nOptional · What small, specific task would you like AI to help with? Please omit personal details.",
    "这条留言会公开，请别写个人资料。任选一题即可，不用说出答案。\n\n进游戏后，你先试了什么？\n\n哪一步让你卡住，或想接着玩？\n\n选答 · 你最希望 AI 帮你完成哪件具体小事？请别写个人资料。",
  );
  const url = "https://github.com/tom19880509-star/games-for-ai/issues/new?" +
    new URLSearchParams({ title, body }).toString();
  const attrs = ' target="_blank" rel="noopener noreferrer"';
  return '<aside class="ferry-invite">' +
    '<a href="ferry.html"' + attrs + '>' +
    T("▷ Watch · 15s", "▷  看短片 · 15 秒") + '</a>' +
    '<a class="respond" href="' + url.replaceAll("&", "&amp;") + '"' + attrs + '>' +
    T("Share feedback ↗", "聊聊这局 ↗") + '</a>' +
    '<small>' + T("Optional public post · GitHub sign-in required. No personal details.",
      "自愿公开留言，需登录 GitHub。请别写个人资料。") +
    '</small></aside>';
}
function play() {
  const s = (state = run()),
    over = s.status !== "playing";
  const feedback =
    s.feedback && !(game === "post" && draft !== s.order && !over)
      ? '<div role="status" class="feedback ' +
        ((s.last && !s.last.ok) || (game === "post" && s.status === "playing")
          ? "bad"
          : "") +
        '">' +
        s.feedback +
        "</div>"
      : "";
  const extra =
    game === "museum" && s.last && s.status !== "stopped"
      ? '<a class="note" href="museum-zh.html#' +
        [
          "orbit",
          "mixture",
          "samples",
          "sectors",
          "shadows",
          "chords",
          "curves",
          "descent",
        ][(seed + s.last.step - 2) % 8] +
        '">' +
        T("Try that experiment · 中文 ↗", "动手试试刚才的实验 ↗") +
        "</a>"
      : "";
  const room = over
    ? finish(s)
    : game === "post"
      ? post(s)
      : game === "pattern"
        ? pattern(s)
        : pick(s);
  const jump =
    game === "post"
      ? "<details><summary>" +
        T("Choose station", "选择车站") +
        '</summary><div class="pager">' +
        stationNames
          .map((_, i) =>
            btn(
              "station:" + (i + 1),
              i + 1,
              s.station === i + 1 ? "current" : "",
            ),
          )
          .join("") +
        "</div></details>"
      : "";
  const next =
    game === "post" ? T("Next stop", "下一站") : T("New round", "换一局");
  return (
    '<section class="game"><div class="bar">' +
    btn("home", T("← Games", "← 选游戏")) +
    '<span class="tiny">' +
    T("Round", "局号") +
    " " +
    seed +
    "</span>" +
    btn("state", T("AI view { }", "AI 局面 { }"), "outline") +
    '</div><article class="stage"><div class="ribbon row"><b>' +
    namesFor()[game][0] +
    '</b><span class="tiny">' +
    (over
      ? T("End", "结束")
      : s.remaining +
        T(s.remaining === 1 ? " turn left" : " turns left", " 步可用")) +
    "</span></div>" +
    (game === "post"
      ? '<div class="scenery">' + panorama(s.station - 1) + "</div>"
      : "") +
    '<div class="body">' +
    (game === "pattern" && !over ? room + feedback : feedback + extra + room) +
    '</div></article><div class="controls">' +
    (over ? "" : btn("stop", T("Stop", "停止")) + btn("next", next)) +
    btn("retry", T("Restart", "重来")) +
    '<a href="' +
    game +
    '-zh.html">' +
    T("Original edition · 中文 ↗", "进入中文原作 ↗") +
    "</a></div>" +
    ferryExtras() +
    (s.status === "stopped" ? "" : toolbox(game)) +
    jump +
    "</section>"
  );
}
function render() {
  document.documentElement.lang = zh ? "zh" : "en";
  $("lang").textContent = zh ? "EN" : "中文";
  $("guide").textContent = T("AI play", "AI 玩法");
  $("audio").textContent = sound ? T("Sound on", "有声") : T("Muted", "静音");
  $("audio").setAttribute("aria-pressed", sound);
  $("credit").textContent = T(
    "No tracking. No automatic play. Take your time.",
    "不追踪，不自动开局。慢慢玩。",
  );
  $("main").innerHTML =
    pane === "shelf"
      ? localShelf()
      : pane === "bottle"
        ? bottlePage()
        : pane === "maker"
          ? builder()
          : game
            ? play()
            : toast() + strip() + home();
  document.title = (game ? namesFor()[game][0] + " · " : "") + "Games for AI";
}
function start(id, index = 1) {
  pane = "";
  game = id;
  seed = index;
  moves = [];
  draft = "";
  render();
  window.scrollTo(0, 0);
}
function help(showState) {
  const prompt = T(
    "If you want to play, choose one game with node play.cjs list. Start with node play.cjs GAME 1. Use only the public JSON, no source or network. Pick a legal move. Repeat that command with all prior moves and your new move, each quoted separately. Play one round, at most 6 moves. Stop earlier on request, at your budget, or when status is no longer playing. Tell me one thing you noticed.",
    "愿意的话，用 node play.cjs list 选一款游戏，用 node play.cjs 游戏名 1 开始。只看公开 JSON，不看源码，不联网。每次重跑同一命令，依次附上之前所有动作和本次合法动作，每个动作单独加引号。只玩一局，最多 6 步。收到停止要求、预算用完或 status 不再是 playing 时立刻停。分享一个发现。",
  );
  const h = $("help");
  h.innerHTML =
    '<div class="row"><h2 id="help-title">' +
    (showState
      ? T("Public board", "公开局面")
      : T("Invite your AI", "邀请 AI 玩一局")) +
    "</h2>" +
    btn("close", "×", "outline", 'aria-label="' + T("Close", "关闭") + '"') +
    "</div><p>" +
    (showState
      ? T(
          "Copy the state to an AI and ask for one legal action. Make that move here. Unsent drafts are private.",
          "复制局面给 AI，请它选一个合法动作，再在这里替它操作。未提交的草稿不会复制。",
        )
      : T(
          "Give a local agent this folder and the prompt below. It needs Node.js. Or start a game here, open AI view and share one board at a time.",
          "将本文件夹和下面的提示交给能用 Node.js 的本地 AI。也可以先开一局，用「AI 局面」逐步分享棋盘。",
        )) +
    '</p><textarea readonly aria-label="Text" id="packet" rows="8"></textarea><div class="actions">' +
    btn("copy", T("Copy", "复制"), "primary") +
    btn("close", T("Back", "返回"), "outline") +
    '</div><p class="note">' +
    T(
      "The games never call a model. You decide whether to spend tokens. An external assistant may have its own costs.",
      "游戏不会调用模型。是否使用 token 由你决定，外部助手可能另有费用。",
    ) +
    '</p><a href="https://github.com/tom19880509-star/games-for-ai/releases/latest/download/games-for-ai.zip">' +
    T("Download offline pack ↓", "下载离线包 ↓") +
    "</a>";
  if (showState && state.status === "playing") {
    h.insertAdjacentHTML(
      "beforeend",
      '<form id="move"><label for="command">' +
        T("Play one suggested move", "执行一条建议动作") +
        '</label><div class="row"><input id="command" autocomplete="off" maxlength="20" required placeholder="' +
        state.legal[0] +
        '"><button class="primary">' +
        T("Play", "执行") +
        '</button></div><small class="red" id="warning" role="alert"></small></form>',
    );
    $("move").onsubmit = (e) => {
      e.preventDefault();
      const cmd = $("command").value.trim();
      const ok =
        (state.legal.includes(cmd) && !cmd.includes("<")) ||
        (game === "post" &&
          cmd.startsWith("send ") &&
          [...cmd.slice(5)].sort().join("") === state.envelopes);
      if (!ok) {
        $("warning").textContent = T(
          "Use one legal action exactly as shown.",
          "请按格式输入一个合法动作。",
        );
        return;
      }
      if (cmd !== "stop" && !spend()) return;
      if (cmd.startsWith("send ")) draft = cmd.slice(5);
      moves.push(cmd);
      if (cmd !== "stop") mark();
      else {
        book.last = null;
        save();
      }
      h.close();
      render();
      window.scrollTo(0, 0);
      tapSound(false, state.status === "won");
    };
  }
  $("packet").value = showState
    ? JSON.stringify({
        ...state,
        visitMoves: left(),
        legal: left()
          ? state.legal
          : state.status === "playing"
            ? ["stop"]
            : [],
      })
    : prompt + " " + requestLimit();
  h.showModal();
}
document.addEventListener("click", async (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  if (routeClub(a)) return;
  if (a === "copy") {
    const field = $("packet");
    field.select();
    let copied = false;
    try {
      await navigator.clipboard.writeText(field.value);
      copied = true;
    } catch {
      try {
        copied = document.execCommand("copy");
      } catch {}
    }
    el.textContent = copied
      ? T("Copied ✓", "已复制 ✓")
      : T("Select and copy", "请手动复制");
    return;
  }
  if (a === "close") return $("help").close();
  if (a === "state") return help(true);
  if (a === "language") {
    zh = !zh;
    render();
    return;
  }
  if (a === "audio") {
    sound = !sound;
    tapSound();
    render();
    return;
  }
  if (a === "home") return start("");
  if (a === "surprise")
    return start(
      Arcade.list[Math.floor(Math.random() * 4)].id,
      1 + Math.floor(Math.random() * 12),
    );
  if (a.startsWith("game:")) return start(a.slice(5));
  if (a.startsWith("station:")) return start("post", Number(a.slice(8)));
  if (a === "retry") return start(game, seed);
  if (a === "next")
    return start(
      game,
      game === "post"
        ? (seed % 12) + 1
        : ((seed - 1 + (game === "museum" ? 3 : 1)) % 999999) + 1,
    );
  const editing =
    a.startsWith("mail:") || a.startsWith("remove:") || a === "clear";
  if (a.startsWith("mail:")) draft += a.slice(5);
  else if (a.startsWith("remove:"))
    draft = [...draft].filter((_, i) => i !== Number(a.slice(7))).join("");
  else if (a === "clear") draft = "";
  else {
    if (a !== "stop" && !spend()) return;
    moves.push(a);
  }
  if (a !== "stop") mark();
  else {
    book.last = null;
    save();
  }
  render();
  const s = state;
  const bad = !editing && (s.last?.ok === false || s.checks?.includes(false));
  tapSound(bad, s.status === "won");
  if (!editing && (game !== "pattern" || s.status !== "playing"))
    window.scrollTo(0, 0);
  if (event.detail === 0) {
    const focus =
      document.querySelector('[data-act="' + a + '"]:not(:disabled)') ||
      document.querySelector(".stage button:not(:disabled)");
    if (focus) focus.focus({ preventScroll: true });
  }
});
render();
fromLink();

// A picture of the experiment, before the prediction.
function exhibit(i) {
  const pen = "#133c3b",
    rust = "#c84829",
    gold = "#ffbe4d";
  const line = (d, c = pen, w = 2) =>
    '<path stroke="' +
    c +
    '" fill="none" stroke-width="' +
    w +
    '" d="' +
    d +
    '"/>';
  const disk = (x, y, r, c) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="' +
    c +
    '" stroke="' +
    pen +
    '" stroke-width="2"/>';
  const text = (x, y, t) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="14" text-anchor="middle" font-family="system-ui" font-weight="600" fill="' +
    pen +
    '">' +
    t +
    "</text>";
  let picture = "";
  if (i === 0) {
    const n = state.board.radius;
    const r = 58 / (n + 2),
      R = n * r;
    picture =
      '<circle cx="150" cy="70" r="' +
      (R + r) +
      '" fill="none" stroke="' +
      pen +
      '" stroke-dasharray="4 4"/>' +
      disk(150, 70, R, "#8bbfb0") +
      disk(150 + R + r, 70, r, gold) +
      line("M150 70h" + R) +
      line("M" + (150 + R + r) + " 70v-" + r, rust, 3) +
      text(65, 75, "R = " + n) +
      text(245, 75, "r = 1");
  } else if (i === 1) {
    picture = text(120, 26, "I") + text(216, 26, "II");
    [
      ["#4385b7", "9 / 10", "2 / 10"],
      ["#d44839", "80 / 100", "1 / 10"],
    ].forEach(([c, a, b], i) => {
      const y = i * 42 + 55;
      picture += disk(49, y, 12, c) + text(120, y + 5, a) + text(216, y + 5, b);
    });
  } else if (i === 2) {
    for (let j = 0; j < 3; j++)
      picture +=
        disk(62 + 88 * j, 64, 32, "#fff9e6") +
        '<g transform="translate(' +
        (62 + 88 * j) +
        " 64) rotate(" +
        270 * j +
        ')">' +
        line("M0 4V-23m-6 6 6-6 6 6", rust, 4) +
        "</g>" +
        text(62 + 88 * j, 122, "0" + (j + 1));
  } else if (i === 3) {
    for (let j = 0; j < 16; j++)
      picture +=
        '<path transform="rotate(' +
        j * 22.5 +
        ' 150 70)" d="M150 70V16a54 54 0 0 1 20.665 4.111Z" fill="' +
        (j % 2 ? gold : pen) +
        '"/>';
  } else if (i === 4) {
    picture =
      '<rect width="72" height="72" x="114" y="24" transform="rotate(23 150 60)" fill="#75b19b" stroke="' +
      pen +
      '" stroke-width="2"/>' +
      line("M103 121h94m-94-5v10m94-10v10", rust, 3);
  } else if (i === 5) {
    picture =
      disk(150, 70, 55, "#fff6dc") +
      line("M150 15L197.63 97.5H102.37Z") +
      line("M99 50H201", rust, 4) +
      disk(150, 70, 2, pen);
  } else if (i === 6) {
    picture =
      line("M60 124L120 16H180L240 124", "#8ebbb1") +
      line("M60 124C120 16 180 16 240 124", rust, 4);
    for (const [x, y] of [
      [60, 124],
      [120, 16],
      [180, 16],
      [240, 124],
    ])
      picture += disk(x, y, 5, gold);
  } else
    picture =
      line("M36 24L264 116M36 24Q44 116 264 116", pen, 3) +
      disk(36, 16, 8, gold) +
      disk(264, 107, 8, rust);
  return '<div class="exhibit">' + svg(picture, "#f6e9ce") + "</div>";
}
