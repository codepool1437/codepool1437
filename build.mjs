import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { refresh } from "./fetch.mjs";
const read = (f) => JSON.parse(readFileSync(f + ".json", "utf8")),
  p = read("profile"),
  face = read("portrait"),
  logos = read("logos");
if (process.argv.includes("--live")) await refresh(p.user);
const d = read("snapshot");
if (d.user !== p.user) throw Error("Run with --live to refresh the account");
const range = (n) => Array.from({ length: n }, (_, i) => i),
  join = (a, f) => a.map(f).join(""),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const glyphs =
  "0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f".split(
    " ",
  );
const days = Object.entries(d.days).sort(),
  total = days.reduce((n, [, x]) => n + x, 0);
let run = 0,
  best = 0,
  end = -1;
days.forEach(([, n], i) => {
  run = n ? run + 1 : 0;
  if (run > best) {
    best = run;
    end = i;
  }
});
const sorted = Object.entries(d.langs).sort((a, b) => b[1] - a[1]),
  sum = sorted.reduce((a, b) => a + b[1], 0);
const langs = sorted
  .slice(0, 5)
  .concat([["Other", sorted.slice(5).reduce((a, b) => a + b[1], 0)]])
  .map(([name, n]) => ({
    name,
    n: (100 * n) / sum,
    count: Math.floor((100 * n) / sum),
  }));
const extra = 100 - langs.reduce((a, b) => a + b.count, 0);
[...langs]
  .sort((a, b) => b.n - b.count - (a.n - a.count))
  .slice(0, extra)
  .forEach((l) => l.count++);
const links = Object.entries(p.links).filter(([, url]) => url);
const arrow = (x, y, color) =>
  '<path d="M' +
  x +
  " " +
  y +
  'l14 -14m-14 0h14v14" fill="none" stroke="' +
  color +
  '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
const cards = [];
mkdirSync("cards", { recursive: true });
for (const dark of [true, false]) {
  const mode = dark ? "dark" : "light",
    bg = dark ? "#0e1015" : "#ffffff",
    ink = dark ? "#faf6ef" : "#151821",
    sub = dark ? "#b0b6c1" : "#505865",
    line = dark ? "#2a2e36" : "#dde1e6",
    empty = dark ? "#1c2028" : "#eef0f4",
    red = dark ? "#ff5149" : "#cf2824",
    hot = dark ? "#ffac84" : "#ac2915";
  const colors = dark
    ? ["#ff5149", "#ff9567", "#ffdb9c", "#77d3c5", "#9aafff", "#9a91ac"]
    : ["#cd2924", "#e46a2b", "#ddaa36", "#258879", "#4f6fcd", "#8d799c"];
  const square = (x, y, s, c, r = 1.3) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    s +
    '" height="' +
    s +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>';
  const txt = (
    x,
    y,
    str,
    size = 20,
    c = ink,
    w = 500,
    mono = false,
    anchor = "start",
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-family="' +
    (mono ? "ui-monospace,Consolas,monospace" : "Arial,Helvetica,sans-serif") +
    '" font-size="' +
    size +
    '" font-weight="' +
    w +
    '" fill="' +
    c +
    '" text-anchor="' +
    anchor +
    '">' +
    esc(str) +
    "</text>";
  const ani = (s, delay = 0, name = "rise") =>
    '<g style="animation:' +
    name +
    " 12s " +
    delay.toFixed(2) +
    's both infinite;transform-box:fill-box;transform-origin:center">' +
    s +
    "</g>";
  const mark = (x, y) =>
    join([0, 1, 2, 3], (i) =>
      square(
        x + (i % 2) * 10,
        y + Math.floor(i / 2) * 10,
        8,
        i === 1 ? hot : red,
      ),
    );
  const head = (name, right = "") =>
    mark(32, 28) +
    txt(63, 44, name, 24, ink, 700) +
    txt(846, 43, right, 15, sub, 500, true, "end");
  function card(id, alt, h, body, w = 880, url) {
    const css =
      "@keyframes rise{0%,100%{opacity:.12;transform:translateY(7px)}5%,71%{opacity:1;transform:none}78%{opacity:.13}}@keyframes drop{0%,100%{opacity:.12;transform:translateY(-18px)}5%,71%{opacity:1;transform:none}78%{opacity:.13}}@keyframes flip{0%,100%{opacity:.12;transform:scaleX(0)}5%,71%{opacity:1;transform:scaleX(1)}78%{opacity:.13}}@keyframes light{0%,100%{opacity:.13}3%,71%{opacity:1}78%{opacity:.13}}@keyframes noise{0%,13%{opacity:.86}22%,83%{opacity:0}98%,100%{opacity:.86}}@media(prefers-reduced-motion:reduce){g{animation:none!important}.noise{display:none}}";
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      w +
      '" height="' +
      h +
      '" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" role="img"><title>' +
      esc(alt) +
      "</title><style>" +
      css +
      '</style><rect x="1" y="1" width="' +
      (w - 2) +
      '" height="' +
      (h - 2) +
      '" rx="18" fill="' +
      bg +
      '" stroke="' +
      line +
      '" stroke-width="2"/>' +
      body +
      "</svg>";
    writeFileSync("cards/" + id + "-" + mode + ".svg", svg);
    if (dark) cards.push({ id, alt, w, url });
  }
  let pixels = "",
    noise = "",
    names = "";
  const palette = [
    "161013",
    "201518",
    "30191d",
    "472023",
    "622627",
    "862b29",
    "a83931",
    "cc4337",
    "e95442",
    "ff7150",
    "ff9468",
    "ffb886",
    "ffdbc0",
    "ffe6d3",
    "fff0dd",
    "fff8ea",
  ];
  for (let k = 0; k < 18; k++) {
    let batch = "";
    face.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        let v = parseInt(ch, 16);
        if ((x + y * 2) % 18 === k)
          batch += square(
            32 + x * 7,
            30 + y * 7,
            6,
            v >= 10 && v <= 13 ? empty : "#" + palette[v],
            1,
          );
      }),
    );
    pixels += ani(batch, k * 0.065, "light");
  }
  p.name
    .toUpperCase()
    .split(" ")
    .slice(0, 2)
    .forEach((word, j) => {
      const pitch = Math.min(13, 465 / (word.length * 6 - 1));
      for (let x = 0; x < word.length * 6 - 1; x++) {
        let col = "";
        for (let y = 0; y < 7; y++) {
          const xx = 356 + x * pitch,
            yy = 69 + j * 101 + y * pitch;
          const on =
            parseInt(
              glyphs[word.charCodeAt(Math.floor(x / 6)) - 65]?.slice(
                y * 2,
                y * 2 + 2,
              ) || "0",
              16,
            ) &
            (16 >> (x % 6));
          const r = Math.abs(Math.sin(x * 133 + y * 67 + j * 43) * 997) % 1;
          noise += square(
            xx,
            yy,
            pitch - 2,
            r > 0.81 ? red : r > 0.66 ? "#932d32" : empty,
          );
          if (on && x % 6 < 5) col += square(xx, yy, pitch - 2, j ? red : ink);
        }
        names += ani(col, 1 + x * 0.043 + j * 0.32, "light");
      }
    });
  card(
    "header",
    p.name + " — " + p.role + " · " + p.location,
    338,
    pixels +
      txt(356, 44, "@" + p.user, 17, sub, 600, true) +
      '<g class="noise" style="animation:noise 12s infinite">' +
      noise +
      "</g>" +
      names +
      txt(356, 299, p.role, 23, ink, 700) +
      txt(846, 298, p.location, 17, sub, 500, true, "end"),
  );
  card(
    "about",
    "About " + p.name + " — " + p.about.map((x) => x[1]).join(" "),
    293,
    head("About me", "git log --oneline") +
      join(p.about, ([tag, s], i) => {
        const y = 92 + i * 53;
        return ani(
          (i
            ? '<path d="M41 ' +
              (y - 54) +
              'v53" stroke="' +
              red +
              '" stroke-width="3"/>'
            : "") +
            square(33, y - 9, 16, red, 2) +
            txt(68, y + 6, tag, 17, hot, 600, true) +
            txt(226, y + 6, s, 20, ink),
          i * 0.58,
        );
      }),
  );
  card(
    "stack",
    "Tools — " + p.stack.join(", "),
    282,
    head("Tech stack") +
      join(p.stack, (s, i) => {
        const x = 30 + (i % 6) * 138,
          y = 69 + Math.floor(i / 6) * 98;
        return ani(
          '<rect x="' +
            x +
            '" y="' +
            y +
            '" width="129" height="89" rx="9" fill="' +
            empty +
            '"/><path transform="translate(' +
            (x + 48) +
            " " +
            (y + 13) +
            ') scale(1.35)" fill="' +
            (i % 3 === 0 ? red : ink) +
            '" d="' +
            logos[s] +
            '"/>' +
            txt(x + 64, y + 72, s, 17, ink, 600, false, "middle"),
          i * 0.16,
          "flip",
        );
      }),
  );
  const labels = [
    "Commits",
    "Pull requests",
    "Issues",
    "Stars",
    "Repositories",
  ];
  card(
    "stats",
    labels.map((l, i) => l + " " + d.stats[i]).join(" · "),
    295,
    head("Public activity", d.date) +
      join(d.stats, (n, i) => {
        const x = 48 + i * 163,
          rows = n
            ? Math.max(
                1,
                Math.round(
                  (7 * Math.log(1 + n)) / Math.log(1 + Math.max(...d.stats)),
                ),
              )
            : 0;
        return (
          join(range(42), (k) => {
            const y = Math.floor(k / 6),
              b = (c) => square(x + (k % 6) * 18, 177 - y * 17, 14, c, 2);
            return (
              b(empty) +
              (y < rows
                ? ani(
                    b(y === rows - 1 ? hot : red),
                    i * 0.21 + y * 0.17 + (k % 6) * 0.03,
                    "drop",
                  )
                : "")
            );
          }) +
          txt(x + 51, 236, n, 34, ink, 700, true, "middle") +
          txt(x + 51, 266, labels[i], 18, sub, 500, false, "middle")
        );
      }),
  );
  let cells = langs.flatMap((l, i) => Array(l.count).fill(colors[i]));
  card(
    "languages",
    langs.map((l) => l.name + " " + l.count + "%").join(" · "),
    256,
    head("Languages", "1 square = 1% of code") +
      join(cells, (c, i) => {
        let x = 33 + (i % 20) * 22,
          y = 77 + Math.floor(i / 20) * 32;
        return (
          square(x, y, 18, empty, 3) +
          ani(square(x, y, 18, c, 3), i * 0.024, "flip")
        );
      }) +
      join(langs, (l, i) => {
        let x = 510 + (i % 2) * 184,
          y = 94 + Math.floor(i / 2) * 55;
        return (
          square(x, y - 13, 14, colors[i]) +
          txt(x + 21, y, l.name, 17, ink, 600) +
          txt(x + 21, y + 21, l.count + "%", 16, sub, 500, true)
        );
      }),
  );
  const off = new Date(days[0][0]).getUTCDay(),
    cols = Math.ceil((off + days.length) / 7),
    pitch = 812 / cols;
  let months = "",
    last = -4;
  const grid = join(days, ([date, n], i) => {
    const col = Math.floor((i + off) / 7),
      x = 34 + pitch * col,
      y = 109 + ((i + off) % 7) * 16;
    if (date.endsWith("-01") && col - last > 3 && col < cols - 2) {
      months += txt(
        x,
        93,
        new Date(date).toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        14,
        sub,
      );
      last = col;
    }
    let base = square(x, y, pitch - 3, empty, 2);
    if (n)
      base += ani(
        square(
          x,
          y,
          pitch - 3,
          [dark ? "#74322f" : "#feb7a6", "#bb3736", red, "#ff8860"][
            Math.min(n, 4) - 1
          ],
          2,
        ),
        col * 0.026,
        "light",
      );
    if (i > end - best && i <= end)
      base += ani(
        square(x, y, pitch - 3, dark ? "#ffe7a2" : "#7339bd", 2),
        1.65 + (i - end + best - 1) * Math.min(0.21, 2 / best),
        "light",
      );
    return base;
  });
  card(
    "streak",
    total + " contributions · longest streak " + best + " days",
    289,
    head("Contribution calendar", total + " contributions") +
      months +
      grid +
      square(34, 247, 14, dark ? "#ffe7a2" : "#7339bd") +
      txt(60, 260, "Longest streak · " + best + " days", 19, ink, 600) +
      txt(
        846,
        260,
        best ? days[end - best + 1][0] + " — " + days[end][0] : "",
        16,
        sub,
        500,
        true,
        "end",
      ),
  );
  const icons = [
    [
      "0000011",
      "0000011",
      "0001100",
      "0101100",
      "0110000",
      "1100000",
      "1100000",
    ],
    [
      "0001000",
      "0011100",
      "1011101",
      "1101011",
      "0111110",
      "0001000",
      "0001000",
    ],
    [
      "1100011",
      "1000001",
      "0011100",
      "0010100",
      "0011100",
      "1000001",
      "1100011",
    ],
    [
      "0001000",
      "0111110",
      "1111111",
      "0101010",
      "0101010",
      "0101010",
      "1111111",
    ],
  ];
  p.projects.forEach(([repo, name, desc, tech], i) => {
    const art = join(icons[i], (row, y) =>
      join([...row], (v, x) =>
        v === "1"
          ? ani(
              square(23 + x * 7, 21 + y * 7, 6, y < 2 ? hot : red, 1),
              (x + y) * 0.12,
              "flip",
            )
          : "",
      ),
    );
    card(
      "project" + i,
      name + " — " + desc,
      163,
      art +
        txt(87, 53, name, 22, ink, 700) +
        arrow(391, 51, red) +
        txt(23, 101, desc, 18, ink) +
        txt(23, 137, tech, 16, sub, 500, true),
      432,
      "https://github.com/" + p.user + "/" + repo,
    );
  });
  links.forEach(([name, url], i) =>
    card(
      "link" + i,
      name,
      67,
      ani(
        mark(19, 24) + txt(51, 41, name, 20, ink, 700) + arrow(173, 40, sub),
        i * 0.2,
      ),
      211,
      url,
    ),
  );
  card(
    "footer",
    "git push · Everything up-to-date",
    81,
    txt(28, 48, "$ git push", 18, sub, 500, true) +
      join(
        range(24),
        (i) =>
          square(180 + i * 17, 34, 13, empty) +
          ani(square(180 + i * 17, 34, 13, red), i * 0.08, "light"),
      ) +
      ani(
        txt(849, 48, "Everything up-to-date", 18, ink, 600, true, "end"),
        2.1,
      ),
    880,
  );
}
function picture({ id, alt, w, url }) {
  const width = w === 880 ? "100%" : w === 432 ? "49%" : "24%";
  const pic =
    '<picture><source media="(prefers-color-scheme: dark)" srcset="./cards/' +
    id +
    '-dark.svg"><img width="' +
    width +
    '" alt="' +
    esc(alt) +
    '" src="./cards/' +
    id +
    '-light.svg"></picture>';
  return url ? '<a href="' + esc(url) + '">' + pic + "</a>" : pic;
}
const group = (a) => '<p align="center">' + a.map(picture).join(" ") + "</p>";
const body = [
  ...cards.slice(0, 6).map((c) => group([c])),
  "## Selected projects",
  group(cards.slice(6, 8)),
  group(cards.slice(8, 10)),
  group(cards.slice(10, -1)),
  group(cards.slice(-1)),
].join("\n\n");
writeFileSync("README.md", body + "\n");
writeFileSync(
  "preview.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    esc(p.name) +
    ' · Profile preview</title><style>body{margin:24px auto;width:94%;max-width:880px;background:#fff;color:#151821;font:16px Arial}img{vertical-align:middle}button{cursor:pointer;border:1px solid #888;padding:9px 18px;border-radius:20px;background:none;color:inherit}body.dark{background:#090b0f;color:white}h2{margin:24px 0 12px}</style><button onclick="toggle()">Switch theme</button>' +
    body.replace("## Selected projects", "<h2>Selected projects</h2>") +
    '<script>function toggle(){let dark=document.body.classList.toggle("dark");for(const s of document.querySelectorAll("source"))s.media=dark?"all":"not all"}toggle()</script></html>',
);
