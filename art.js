// Artwork from Mist Post
const art = [
  '<path fill="#254c65" d="M4 8Q19 10 29 16Q36 5 52 3L37 22L53 20L42 27Q35 37 23 37L5 50L14 35L2 34L21 26Z"/><path fill="#ec8b4d" d="M17 32L37 25Q31 36 17 32"/>',
  '<path fill="none" stroke="#9e4029" stroke-width="4" d="M41 21C56 11 57 40 40 36"/><path fill="#b84c30" d="M5 17L17 28Q24 16 40 19Q51 30 41 45H19L3 21L2 17Z"/><path fill="#ffca73" d="M17 28H45V32H19ZM19 16H42L34 11H27Z"/><circle cx="31" cy="9" r="4" fill="#8a3b26"/>',
  '<g stroke="#9a561d" stroke-width="3"><circle cx="28" cy="43" r="6" fill="#b87429"/><path fill="#ffbf4e" d="M10 39C21 30 7 12 27 11C48 10 35 30 46 39Z"/><path d="M7 40H49M28 11V5" stroke-linecap="round"/></g><path d="M20 26Q20 17 26 17" fill="none" stroke="#fff4bc" stroke-width="3"/>',
  '<path fill="#6b4126" d="M24 24H32V52H24Z"/><path fill="#2e6b52" d="M28 2L11 23H19L6 35H15L4 44H52L41 35H50L37 23H45Z"/><path fill="#83a46c" d="M28 7V42H11L22 33H14L26 20H18Z"/>',
  '<circle cx="28" cy="28" r="24" fill="#415771"/><path fill="#f8c868" d="M30 9A19 19 0 1 0 47 34A17 17 0 0 1 30 9M38 12L40 18L46 20L40 22L38 28L36 22L30 20L36 18Z"/>',
  '<path d="M7 39Q9 15 28 9C46 6 55 27 42 39Q34 47 10 48Z" fill="#f09a7c" stroke="#98455d" stroke-width="2.2"/><path d="M10 46Q44 38 42 24C40 10 19 14 20 28C21 38 37 35 34 25Q32 20 27 25" fill="none" stroke="#9d4861" stroke-width="3"/>',
  '<path fill="#e56825" d="M6 30Q5 12 28 16Q52 12 50 30Q49 47 28 48Q6 47 6 30"/><path fill="#446841" d="M10 9Q20 9 26 14L28 5L34 6L31 14Q39 9 47 11L38 17L46 21L31 20L27 26L24 20L11 22L19 16Z"/><path d="M12 31Q12 26 15 24" stroke="#ffbf78" stroke-width="3" fill="none"/>',
];
function icon(i) {
  return '<svg aria-hidden="true" viewBox="0 0 56 56">' + art[i] + "</svg>";
}
function panorama(index) {
  const [sky, mist, mtn, near, sun] = [
    ["#dedcba", "#fbefd7", "#99b7ae", "#58897a", "#ec955f"],
    ["#b8dbd4", "#faedc3", "#8aafa7", "#49776b", "#f7bf61"],
    ["#f0c69c", "#ffedd7", "#9baaa2", "#567e79", "#f4814d"],
    ["#9f9cb0", "#f7cdac", "#847b8b", "#395a67", "#ffaf69"],
  ][Math.floor(index / 3)];
  const pine =
    '<path fill="#204c41" d="M0 0L-20 38H-12L-26 58H-18L-30 75H-4V93H4V75H30L18 58H26L12 38H20Z"/>';
  const wheels =
    '<g fill="#142e2b" stroke="#b3b6a0" stroke-width="2"><circle cx="22" cy="47" r="9"/><circle cx="70" cy="47" r="9"/></g>';
  const car =
    '<rect x="3" y="9" width="85" height="35" rx="2" fill="#25554d"/><path stroke="#163c39" stroke-width="5" d="M0 9H91M0 44H98"/><path stroke="#fde2a6" stroke-width="12" stroke-dasharray="10 5" d="M10 23H83"/><path stroke="#ebbe75" stroke-width="2" d="M4 35H88"/>' +
    wheels;
  return (
    '<svg aria-hidden="true" viewBox="0 0 1200 190" preserveAspectRatio="xMaxYMid slice">' +
    '<rect width="1200" height="190" fill="' +
    sky +
    '"/><circle fill="' +
    sun +
    '" cx="1060" cy="56" r="38"/>' +
    '<path fill="' +
    mist +
    '" d="M0 81Q623 30 790 48T1155 62L810 64L940 80L1200 78V190H0Z"/>' +
    '<path fill="' +
    mtn +
    '" d="M0 65L320 0L400 30L478 13L554 62L622 22L741 90L830 42L910 83L1000 96L1080 127L1200 56V190H0Z"/>' +
    '<path fill="' +
    near +
    '" d="M0 90L360 101L524 59L634 91L744 57L825 100L926 75L1074 130L1200 104V190H0Z"/>' +
    (index >= 5
      ? '<path fill="#96bcbc" d="M560 141L859 117H1200V164H540Z"/><path stroke="#f9e6c9" stroke-width="2" d="M966 122h108m-16 6h59m-131 5h105m15 7h48"/>'
      : "") +
    (index >= 9
      ? '<g transform="translate(1123 55)"><path fill="#f6efd0" d="M0 65L6 0H20L26 65"/><path stroke="#bf5c38" stroke-width="10" d="M4 23h17M2 47h21"/><path fill="#314c4d" d="M0 5V-10L13-23L26-10V5"/><rect x="6" y="-8" width="14" height="9" fill="#ffdc8d"/></g>'
      : "") +
    '<g fill="#18413c"><path d="M0 164H1200V190H0Z"/><path stroke="#795638" stroke-width="5" d="M0 159H1200"/></g>' +
    '<g transform="translate(' +
    (919 + index * 8) +
    ' 102)"><g transform="translate(-184 0)">' +
    car +
    '</g><g transform="translate(-92 0)">' +
    car +
    "</g>" +
    '<path fill="#ba4528" d="M2 42V4H40V18H79L89 42Z"/><path fill="#fde2a6" d="M10 10H31V26H10Z"/><path fill="#1b3c3b" d="M-4 0H45V5H-4ZM59 18L57 2H73L71 18ZM-3 41H92V46H-3Z"/>' +
    wheels +
    '<path fill="none" stroke="#ed9863" stroke-width="3" d="M22 47H70"/>' +
    '<g fill="#fff9ea" opacity=".85"><circle cx="62" cy="-10" r="8"/><circle cx="44" cy="-18" r="12"/><ellipse cx="17" cy="-24" rx="22" ry="14"/><ellipse cx="-26" cy="-26" rx="26" ry="10"/></g></g>' +
    [38, 95, 117, 405, 432, 506, 570, 630, 1182]
      .map(
        (x, j) =>
          '<g transform="translate(' +
          x +
          " 177) scale(" +
          (0.5 + (j % 4) * 0.23) +
          ') translate(0 -93)">' +
          pine +
          "</g>",
      )
      .join("") +
    "</svg>"
  );
}

const stops = [
  [
    "松针坡",
    "清晨五点，第一只燕子往山下飞。",
    "沈奶奶：今早我在树底下捡了一把松针，夹在卡片里。要是邮车拐弯时把它们颠散了，你就闻闻信封。",
    "守林人 · 阿岚",
  ],
  [
    "云上茶棚",
    "薄雾漫过茶棚，水壶在响。",
    "记得您教我在信封上写「海」吗？我总把三点水挤到信封外面。今天沏了两杯茶，一杯放在窗外，请云喝。",
    "卖茶的 · 小伍",
  ],
  [
    "半山小学",
    "山路绕了三圈，铃声先到了。",
    "老师让我们画海。全班用了同一块蓝蜡笔，到我这里只剩一点点。我画了一条缝，说这是从车窗里第一次看见的海。",
    "三年级 · 阿禾",
  ],
  [
    "黄石桥",
    "铁轨旁边，柿子比信号灯还亮。",
    "您替我把第一筐柿子寄下山那年，麻绳还是您出的。今天桥头最矮的树上我留了两个，您伸手就够得着。",
    "果农 · 何叔",
  ],
  [
    "慢车站",
    "桥那头，一列空车靠站了。",
    "四十年，您天天把邮袋送到这班车上，一次也没跟着上来。靠窗那块玻璃有点花，我刚往上面呵了口气，擦亮了。",
    "列车员 · 小裴",
  ],
  [
    "纸鸢滩",
    "河面露出一截白沙，风开始转向。",
    "小时候我问，风筝能寄吗？您说能，可它自己会飞。我现在把线放得好长。您从桥上经过时，看见那条红尾巴没有？",
    "扎纸匠 · 阿桥",
  ],
  [
    "双桨渡",
    "铁路在这里挨着河，船跟得上车。",
    "去年涨水，您把整村的信放在搪瓷盆里，一手扶盆，一手摇桨。那两下我记住了。今天我摇给您看。",
    "摆渡人 · 大满",
  ],
  [
    "芦苇湾",
    "车窗里多了一道晃动的银线。",
    "我们按您寄来的图纸在老船上开了个小窗。下午三点，太阳正好把水面的光印到舱顶。您看，河也会盖邮戳。",
    "修船工 · 谷雨",
  ],
  [
    "咸水巷",
    "街口的小摊第一次卖起了贝壳。",
    "这枚海螺有个小缺口，是我第一次摆摊时摔的。您说不碍事，声音又不会漏出去。贴近听，里头还有整片海。",
    "摊主 · 小溪",
  ],
  [
    "晚灯塔",
    "暮色压低，塔顶亮了一圈。",
    "您总问我，海上那么黑，灯能照到哪儿。刚才您坐的那节车厢也亮灯了。我从塔上看得见，像一行会走的小字。",
    "守塔人 · 阿慎",
  ],
  [
    "白帆埠",
    "轨道尽头传来一声长笛。",
    "我把鞋放在站台左边的长凳底下了。穿那双旧的吧。新鞋会舍不得踩进水里，您第一次来，得踩进去才算。",
    "女儿 · 秋",
  ],
  [
    "海的回信",
    "终点没有邮筒，只有一片潮湿的沙。",
    "这回换我写给你们。原来海不是蓝蜡笔那一种颜色。我脱了鞋，它就把一路上攒的松针、云、柿子和灯火，一样一样，轻轻放回我脚边。",
    "你们的老邮差 · 沈",
  ],
];
