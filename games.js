// Games for AI • common rules, no I/O. One call replays one short round.
(function (root) {
  "use strict";
  // Original Mist Post constraints, keeps the original position convention.
  const LEVELS = [
    {
      n: 4,
      clues: [
        ["at", 2, 1],
        ["at", 1, 3],
        ["before", 0, 3],
      ],
    },
    {
      n: 4,
      clues: [
        ["at", 1, 2],
        ["step", 1, 2, 1],
        ["before", 2, 0],
      ],
    },
    {
      n: 4,
      clues: [
        ["at", 3, 4],
        ["gap", 2, 3, 1],
        ["far", 1, 2],
      ],
    },
    {
      n: 5,
      clues: [
        ["at", 2, 4],
        ["step", 0, 2, 1],
        ["before", 2, 4],
        ["far", 3, 0],
      ],
    },
    {
      n: 5,
      clues: [
        ["side", 3, 0],
        ["before", 0, 4],
        ["step", 0, 1, 1],
        ["gap", 4, 3, 2],
      ],
    },
    {
      n: 5,
      clues: [
        ["side", 2, 0],
        ["gap", 2, 0, 1],
        ["before", 4, 3],
        ["far", 1, 3],
        ["not", 4, 2],
      ],
    },
    {
      n: 6,
      clues: [
        ["middle", 3, 2, 5],
        ["step", 5, 0, 2],
        ["gap", 4, 3, 1],
        ["before", 4, 1],
        ["side", 4, 0],
      ],
    },
    {
      n: 6,
      clues: [
        ["middle", 1, 2, 4],
        ["middle", 2, 3, 4],
        ["before", 2, 4],
        ["gap", 2, 5, 2],
        ["far", 1, 2],
        ["not", 0, 3],
      ],
    },
    {
      n: 6,
      clues: [
        ["gap", 5, 4, 2],
        ["gap", 1, 2, 1],
        ["step", 3, 2, 2],
        ["middle", 3, 5, 4],
        ["far", 3, 5],
      ],
    },
    {
      n: 7,
      clues: [
        ["middle", 6, 2, 5],
        ["before", 2, 5],
        ["gap", 2, 3, 2],
        ["step", 4, 1, 1],
        ["not", 5, 4],
        ["side", 1, 0],
        ["far", 5, 4],
      ],
    },
    {
      n: 7,
      clues: [
        ["gap", 1, 3, 2],
        ["gap", 6, 3, 3],
        ["side", 0, 1],
        ["far", 2, 3],
        ["middle", 1, 4, 5],
        ["before", 2, 4],
        ["middle", 0, 6, 3],
      ],
    },
    {
      n: 7,
      clues: [
        ["middle", 4, 5, 3],
        ["middle", 4, 0, 6],
        ["gap", 4, 3, 2],
        ["before", 2, 6],
        ["before", 4, 5],
        ["side", 4, 0],
        ["far", 2, 6],
        ["far", 2, 0],
      ],
    },
  ];

  const permCache = new Map();
  function arrangements(n) {
    if (permCache.has(n)) return permCache.get(n);
    const pool = [],
      a = new Array(n).fill(0);
    function go(pos) {
      if (pos > n) {
        pool.push(a.slice());
        return;
      }
      for (let i = 0; i < n; i++)
        if (!a[i]) {
          a[i] = pos;
          go(pos + 1);
          a[i] = 0;
        }
    }
    go(1);
    permCache.set(n, pool);
    return pool;
  }
  function test(rule, p) {
    const [type, a, b, c] = rule,
      A = p[a],
      B = p[b],
      C = p[c];
    switch (type) {
      case "at":
        return A === b;
      case "not":
        return A !== b;
      case "before":
        return A < B;
      case "step":
        return B - A === c;
      case "gap":
        return Math.abs(A - B) === c;
      case "far":
        return Math.abs(A - B) > 1;
      case "middle":
        return (A < B && B < C) || (C < B && B < A);
      case "side":
        return (A === 1 || A === p.length) === (b === 0);
    }
    return false;
  }

  // Original Pattern Kiln lattice transformations.
  const W = 256,
    half = W / 2,
    wrap = (n) => ((n % W) + W) % W;
  // Tile origin is the upper-left; coordinates are integral, y down.
  // Each triple is [number of positive quarter turns, flip y, shift by (1/2,1/2) before turn].
  const single = [[0, 0, 0]],
    rot = [0, 1, 2, 3].map((t) => [t, 0, 0]);
  const groups = {
    p1: single,
    pm: [...single, [0, 1, 0]],
    pg: [...single, [0, 1, 1]],
    p2: [rot[0], rot[2]],
    p4: rot,
    p4m: [...rot, ...rot.map(([k]) => [k, 1, 0])],
    p4g: [...rot, ...rot.map(([k]) => [k, 1, 1])],
  };
  function act([x, y], [k, m, g]) {
    if (m) y = -y;
    if (g) {
      x += half;
      y += half;
    }
    for (let i = 0; i < k; i++) [x, y] = [-y, x];
    return [x, y];
  }
  function orbit(point, code) {
    const q = new Map();
    for (const op of groups[code]) {
      const p = act(point, op).map(wrap);
      q.set(p.join(","), p);
    }
    return [...q.values()];
  }
  const ids = ["ferry", "pattern", "post", "museum"];
  const letters = "ABCDEFG";
  function inspect(order) {
    const p = [];
    for (let i = 0; i < order.length; i++) p[letters.indexOf(order[i])] = i + 1;
    return p;
  }
  function clue([k, a, b, c], zh) {
    const A = letters[a],
      B = letters[b],
      C = letters[c];
    const words = {
      at: [A + " in slot " + b, A + " 在第 " + b + " 格"],
      not: [A + " not in slot " + b, A + " 不在第 " + b + " 格"],
      side: [
        A + (b ? " off both ends" : " at either end"),
        A + (b ? " 不在两端" : " 在左端或右端"),
      ],
      before: [A + " left of " + B, A + " 在 " + B + " 左边"],
      step: [
        B +
          (c === 1
            ? " immediately right of "
            : " exactly " + c + " slots right of ") +
          A,
        B + " 在 " + A + " 右边，位置差 " + c,
      ],
      gap: [
        A +
          " and " +
          B +
          (c === 1 ? " are neighbors" : " have slot numbers differing by " + c),
        A + " 与 " + B + " 的格号相差 " + c,
      ],
      far: [A + " and " + B + " are not neighbors", A + " 与 " + B + " 不相邻"],
      middle: [
        B + " somewhere between " + A + " and " + C + " in either order",
        B + " 在 " + A + " 与 " + C + " 之间，方向不限",
      ],
    };
    return words[k][+zh];
  }
  // Count possible orders after every clue. Shown only after delivery.
  function countOrders({ n, clues }) {
    let possible = arrangements(n),
      counts = [possible.length];
    for (const rule of clues) {
      possible = possible.filter((p) => test(rule, p));
      counts.push(possible.length);
    }
    return counts;
  }
  function random(seed) {
    let a = seed;
    return (n) => {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      return Math.floor((a / 4294967296) * n);
    };
  }
  function shuffle(a, r) {
    for (let i = a.length - 1; i > 0; i--) {
      let j = r(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const points = Array.from(
    { length: 16 },
    (_, i) => "abcd"[i % 4] + (1 + Math.floor(i / 4)),
  );
  function stamps(mode) {
    return Object.fromEntries(
      points.map((key, i) => [
        key,
        orbit([32 + 64 * (i % 4), 32 + 64 * Math.floor(i / 4)], mode)
          .map(([x, y]) => points[(x - 32) / 64 + (4 * (y - 32)) / 64])
          .sort(),
      ]),
    );
  }
  function makePattern(seed) {
    const r = random(seed),
      mode = ["pm", "p4", "pg", "p2", "p4m", "p4g", "p1"][(seed - 1) % 7],
      effects = stamps(mode);
    const orbits = shuffle(
      [...new Set(Object.values(effects).map((a) => a.join(" ")))],
      r,
    );
    const target = orbits
      .slice(0, Math.min(orbits.length - 1, 2 + r(3)))
      .join(" ")
      .split(" ")
      .sort();
    return { mode, effects, target, ink: [] };
  }
  // Three small rooms, one letter. Generate decoys that fail an actual constraint.
  function ferry(seed, stage, T) {
    const r = random(seed * 79 + stage);
    const choices = shuffle(["a", "b", "c"], r);
    if (stage === 0) {
      let bits = (5 + r(26)).toString(2).padStart(5, "0");
      let other = (i) =>
        [...bits].map((v, j) => (j === i ? String(1 - v) : v)).join("");
      const options = Object.fromEntries(
        choices.map((k, i) => [k, [bits, other(1), other(3)][i]]),
      );
      return {
        q: {
          room: T("Loom", "织坊"),
          goal: T(
            "Deliver one letter through three rooms. First, tap the thread that matches the seal exactly.",
            "把信送过三间屋。先点与信封印纹完全相同的线。",
          ),
          seal: bits,
          options,
        },
        correct: choices[0],
        why: T(
          "Read all five stitches from left to right.",
          "从左到右对照五针。",
        ),
      };
    }
    if (stage === 1) {
      const a = 1 + r(2),
        b = 3 - a;
      const options = Object.fromEntries(
        choices.map((k, i) => [
          k,
          [
            [a, 0, 0, b],
            [b, 0, 0, a],
            [0, b, a, 0],
          ][i],
        ]),
      );
      return {
        q: {
          room: T("Two shadows", "一城两影"),
          goal: T(
            "Find the town. Each plan gives heights in two rows. Match BOTH the tallest stack in each column (left to right) and each row (top to bottom).",
            "找到城镇。每幅图是两行楼高，0 是空地。每列最高楼从左到右、每行最高楼从上到下都要吻合。",
          ),
          columns: [a, b],
          rows: [a, b],
          options,
        },
        correct: choices[0],
        why: T(
          "Compare the highest number in each row AND column.",
          "分别比较各行、各列的最大数。",
        ),
      };
    }
    const [a, b, c] = choices;
    // Exactly one true in each pair eliminates c, then b.
    const notes = [
      [a, b],
      [a, c],
    ].map((pair) => shuffle(pair, r));
    return {
      q: {
        room: T("Half-truth tea", "半真茶馆"),
        goal: T(
          "Which cup hides the reply? Each guest points to two cups and says “it’s here” twice. Exactly ONE claim per guest is true.",
          "回信在哪只杯下？每位茶客各指两只杯子，都说「在这里」。每人恰好说对一次。",
        ),
        guests: notes,
        options: { a: "A", b: "B", c: "C" },
      },
      correct: a,
      why: T(
        "A cup must fit both guests’ claims.",
        "杯子必须同时符合两位茶客的证词。",
      ),
    };
  }
  function museum(seed, stage, T) {
    const i = (seed - 1 + stage) % 8,
      r = random(seed * 5003 + stage),
      n = 1 + r(4),
      k = n + 1;
    const bank = [
      [
        T("Rolling coin", "滚动的硬币"),
        T(
          "A coin of radius 1 rolls without slipping once around the OUTSIDE of a fixed circle of radius " +
            n +
            ". How many turns relative to the page?",
          "半径 1 的硬币沿半径 " +
            n +
            " 的固定圆外侧无滑动滚一周，相对纸面自转几圈？",
        ),
        [k, n, k + 1],
        T(
          "Its center travels 2π × " +
            k +
            ". Divide by the coin circumference 2π.",
          "圆心走了 2π × " + k + "，除以硬币周长 2π。",
        ),
      ],
      [
        T("Blue ink", "蓝墨水"),
        T(
          "On easy / hard cards, Blue gets 9/10 and 2/10. Red gets 80/100 and 1/10. Who has the higher overall hit rate?",
          "简单卡、困难卡两组中，蓝队分别答对 9/10、2/10，红队为 80/100、1/10。合并后谁的正确率更高？",
        ),
        [T("Red", "红"), T("Blue", "蓝"), T("Tie", "平手")],
        T(
          "Red: 81/110 ≈ 74%. Blue: 11/20 = 55%. Count attempts, not just rates.",
          "红队 81/110 ≈ 74%，蓝队 11/20 = 55%。两组尝试次数不同。",
        ),
      ],
      [
        T("Slow shutter", "慢快门"),
        T(
          "A dial turns clockwise 270° per photo. Joining each pair of frames by the shortest rotation, which way does it seem to go?",
          "指针每拍一张顺时针转 270°。如果用最短的转动接起画面，看起来往哪边走？",
        ),
        [
          T("Counterclockwise", "逆时针"),
          T("Clockwise", "顺时针"),
          T("Still", "不动"),
        ],
        T(
          "270° clockwise ends at the same mark as 90° backwards.",
          "顺时针 270° 和逆时针 90° 落点相同。",
        ),
      ],
      [
        T("Paper pie", "纸圆饼"),
        T(
          "Cut a disk into 16 equal wedges. Alternate them up and down, keeping every curved edge. Is the result an exact rectangle?",
          "把圆等分成 16 片扇形，上下交错拼合，保留全部弧边。现在是严格的长方形吗？",
        ),
        [T("No", "不是"), T("Yes", "是")],
        T(
          "The arcs remain. More slices bring it closer to a rectangle.",
          "弧边还在。切得越细，才越接近长方形。",
        ),
      ],
      [
        T("Shadow show", "影子戏"),
        T(
          "A square of side " +
            n +
            " rotates flat on paper. What is its widest horizontal projection?",
          "边长 " + n + " 的正方形贴着纸转，横向最宽能有多宽？",
        ),
        [n + " × √2", String(n), String(2 * n)],
        T(
          "Turn it 45°. Its diagonal is now horizontal.",
          "转 45°，对角线正好水平。",
        ),
      ],
      [
        T("A line at random", "随机弦"),
        T(
          "Place a chord at a uniform distance from 0 to radius R from the center. What fraction are longer than the side of an inscribed equilateral triangle?",
          "弦到圆心的距离在 0 到半径 R 之间均匀抽取。弦比内接等边三角形边长更长的概率是多少？",
        ),
        ["1/2", "1/3", "1/4"],
        T(
          "That triangle side is R/2 from the center. A closer chord is longer.",
          "三角形边距圆心 R/2，更近的弦更长。",
        ),
      ],
      [
        T("Bending wire", "弯线"),
        T(
          "A cubic Bézier starts at (0,0), then uses controls (1,3), (2,3) and ends at (3,0). At t = ½ what is its height?",
          "三次贝塞尔曲线从 (0,0) 出发，控制点 (1,3)、(2,3)，终点 (3,0)。参数为 ½ 时高度是多少？",
        ),
        ["2.25", "3", "1.5"],
        T(
          "Average adjacent heights repeatedly: 0 3 3 0 → 1.5 3 1.5 → 2.25 2.25 → 2.25.",
          "相邻高度反复取平均，0 3 3 0 → 1.5 3 1.5 → 2.25 2.25 → 2.25。",
        ),
      ],
      [
        T("Race to the shore", "下坡赛"),
        T(
          "Two beads slide from rest down different frictionless tracks with the same vertical drop under uniform gravity. At the bottom, which has greater speed?",
          "两颗小珠从静止沿不同的光滑轨道下滑，重力恒定且落差相同。到底时谁的速率大？",
        ),
        [
          T("Equal", "一样"),
          T("Shorter path", "短路程"),
          T("Steeper start", "起点更陡"),
        ],
        T(
          "Same drop, same speed √(2gh). Travel times can still differ.",
          "落差相同，末速率都是 √(2gh)，到达时间却可以不同。",
        ),
      ],
    ];
    let [room, goal, answers, why] = bank[i],
      correct = String(answers[0]);
    let options = Object.fromEntries(
      shuffle(answers, r).map((answer, j) => ["abc"[j], String(answer)]),
    );
    return {
      q: { room, goal, options, exhibit: i, ...(i === 0 ? { radius: n } : {}) },
      correct: Object.keys(options).find((key) => options[key] === correct),
      why,
    };
  }
  const caps = { ferry: 6, pattern: 8, post: 4, museum: 3 };
  function run(game, seed = 1, actions = [], limit = caps[game], lang = "en") {
    if (
      !ids.includes(game) ||
      !Number.isSafeInteger(seed) ||
      seed < 1 ||
      seed > 999999 ||
      !Array.isArray(actions) ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > caps[game]
    )
      throw Error(
        "Use a listed game, seed 1–999999, an action array and a positive limit within its cap.",
      );
    const zh = lang === "zh",
      T = (a, b) => (zh ? b : a);
    let s = {
        game,
        seed,
        status: "playing",
        remaining: limit,
        feedback: "",
        moves: [],
      },
      stage = 0,
      question;
    if (game === "post") {
      let station = ((seed - 1) % 12) + 1,
        level = LEVELS[station - 1],
        envelopes = letters.slice(0, level.n);
      Object.assign(s, {
        station,
        envelopes,
        goal: T(
          "Use every letter once, left to right, starting at slot 1. Satisfy every clue.",
          "从第 1 格开始从左到右放信，每封用一次，满足全部线索。",
        ),
        clues: level.clues.map((x) => clue(x, zh)),
        legal: ["send <permutation of " + envelopes + ">"],
      });
    } else if (game === "pattern") {
      Object.assign(s, makePattern(seed), {
        goal: T(
          "Match target exactly. Tap toggles all cells in effects[key]. Columns a–d, rows 1–4 from top.",
          "复原目标。点一格会翻转对应的整组格子。列 a–d，行 1–4 从上往下。",
        ),
        legal: points.map((k) => "tap " + k),
      });
    } else if (game === "museum") s.score = 0;
    function ask() {
      question = (game === "ferry" ? ferry : museum)(seed, stage, T);
      s.step = stage + 1;
      s.board = question.q;
      s.board.options = Object.fromEntries(
        Object.entries(s.board.options).sort(),
      );
      s.legal = Object.keys(s.board.options)
        .sort()
        .map((x) => "pick " + x);
    }
    if (["ferry", "museum"].includes(game)) ask();
    for (const action of actions) {
      if (s.status !== "playing") break;
      s.moves.push(action);
      if (action === "stop") {
        s.status = "stopped";
        s.feedback = T("Round put away.", "这局先收好。");
        break;
      }
      s.remaining--;
      if (
        typeof action !== "string" ||
        (game === "post"
          ? !(
              action.startsWith("send ") &&
              action.length === 5 + s.envelopes.length &&
              [...action.slice(5)].sort().join("") === s.envelopes
            )
          : !s.legal.includes(action))
      ) {
        s.feedback = T(
          "Illegal move. Check legal.",
          "动作无效，请看合法动作。",
        );
        s.invalid = true;
      } else {
        delete s.invalid;
        let key = action.split(" ")[1];
        if (game === "post") {
          const level = LEVELS[s.station - 1];
          s.order = key;
          s.checks = level.clues.map((c) => test(c, inspect(key)));
          if (s.checks.every(Boolean)) {
            s.status = "won";
            s.feedback = T(
              "Stamped! Possible orders after each clue",
              "已盖戳！逐条应用线索后的可行排法",
            );
            s.proof = countOrders(level);
          } else
            s.feedback =
              T("Check clue ", "检查线索 ") + (s.checks.indexOf(false) + 1);
        } else if (game === "pattern") {
          const ink = new Set(s.ink);
          for (const cell of s.effects[key]) {
            if (ink.has(cell)) ink.delete(cell);
            else ink.add(cell);
          }
          s.ink = [...ink].sort();
          const missing = points.filter(
            (p) => s.ink.includes(p) !== s.target.includes(p),
          ).length;
          s.feedback = missing
            ? missing +
              T(missing === 1 ? " cell differs" : " cells differ", " 格不同")
            : T("A perfect repeat!", "纹样吻合！");
          if (!missing) s.status = "won";
        } else {
          const ok = key === question.correct;
          s.last = { step: stage + 1, choice: key, ok };
          if (game === "museum") {
            s.score += Number(ok);
            s.feedback =
              question.q.room +
              " · " +
              (ok
                ? T("Yes! ", "猜对了！")
                : T("Answer: ", "答案是 ") +
                  question.q.options[question.correct] +
                  ". ") +
              question.why;
            if (++stage === 3) s.status = "finished";
            else ask();
          } else {
            s.feedback = ok
              ? [
                  T("Seal matched. Find the town.", "印纹吻合，去找城镇。"),
                  T("Both shadows match. Time for tea.", "两影吻合，去茶馆。"),
                  T(
                    "Inside the cup: “I kept your seat by the river.”",
                    "茶杯里藏着回信：「靠河的座位还给你留着。」",
                  ),
                ][stage]
              : question.why;
            if (ok) {
              if (++stage === 3) s.status = "won";
              else ask();
            }
          }
        }
      }
      if (!s.remaining && s.status === "playing") s.status = "limit";
    }
    s.legal = s.status === "playing" ? [...s.legal, "stop"] : [];
    return s;
  }
  const games = { list: ids.map((id) => ({ id, cap: caps[id] })), run };
  if (typeof module !== "undefined" && module.exports) module.exports = games;
  else root.Arcade = games;
})(globalThis);
