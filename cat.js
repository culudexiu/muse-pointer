"use strict";
const TAU = Math.PI * 2,
  { sin, cos, abs, PI } = Math;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
  mix = (a, b, p) => a + (b - a) * p,
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const colors = [
  ["奶橘", "#ffa85b", "#d76a32", "#fff5da", "#613a2d", "#5d3825"],
  ["煤球", "#423d50", "#292537", "#574e62", "#252130", "#ffd458"],
  ["三花", "#fffbeb", "#d57a38", "#fffef4", "#5e4138", "#74ba8a"],
  ["蓝白", "#97a8be", "#647791", "#fdfbf0", "#374253", "#66bfc3"],
  ["自选", "#b597cc", "#9168a2", "#fff4ef", "#4d354e", "#975731"],
];
const actions = [
  "发呆",
  "散步",
  "飞奔",
  "坐下",
  "等加载",
  "趴下",
  "熟睡",
  "睡醒",
  "左爪",
  "右爪",
  "双爪",
  "转晕",
  "蹭蹭",
  "伸懒腰",
  "喵呜",
  "翻滚",
];
const times = [
  3.2, 0.84, 0.56, 2.5, 1.55, 1.45, 3.2, 1.75, 0.66, 0.66, 0.78, 1.85, 1.9, 1.8,
  1.28, 1.15,
];
let skin = 0;
const ink = "#392a2a";
function surface(canvas, w, h) {
  const d = Math.min(2, window.devicePixelRatio || 1);
  if (
    canvas.width !== Math.round(w * d) ||
    canvas.height !== Math.round(h * d)
  ) {
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  let c = canvas.getContext("2d");
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  c.lineJoin = c.lineCap = "round";
  return c;
}
function ellipse(c, x, y, a, b, f, s = null, l = 2, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, TAU);
  paint(c, f, s, l);
}
function paint(c, f, s, l, p) {
  if (f) {
    c.fillStyle = f;
    p ? c.fill(p) : c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = l;
    p ? c.stroke(p) : c.stroke();
  }
}
function path(c, d, f, s, l = 2) {
  paint(c, f, s, l, new Path2D(d));
}
function line(c, d, s, w = 2) {
  path(c, d, null, s, w);
}
function label(c, t, x, y, size, clr) {
  c.save();
  c.font = "bold " + size + "px system-ui";
  c.fillStyle = clr;
  c.textAlign = "center";
  c.fillText(t, x, y);
  c.restore();
}
function spark(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  path(
    c,
    "M0 -1 Q.12 -.12 .82 0 Q.12 .12 0 1 Q-.12 .12 -.82 0 Q-.12 -.12 0 -1",
    color,
  );
  c.restore();
}

// All positions in the kitten's own joint space, origin between chin and chest.
function kitten(c, X, Y, size, id, t, angle = PI / 2, coat = skin, opts = {}) {
  const [, fur, mark, white, edge, iris] = colors[coat],
    black = coat === 1,
    calico = coat === 2;
  const u = (t % times[id]) / times[id],
    a = u * TAU,
    pulse = sin(PI * u) ** 2,
    breathe = sin(a);
  const walk = id === 1 || id === 2,
    fast = id === 2,
    step = walk ? sin(a) : 0;
  const lie =
    id === 6
      ? 1
      : id === 5
        ? smooth(u * 1.6)
        : id === 7
          ? 1 - smooth(u * 2.4)
          : 0;
  const stretch = id === 13 ? pulse : 0,
    pet = id === 12 ? pulse : 0,
    roll = id === 15,
    spin = id === 11;
  const sit = id === 3 || id === 4 || id === 14,
    skew = cos(angle),
    back = sin(angle) < -0.5,
    side = abs(skew),
    dir = skew < 0 ? -1 : 1;
  const punch = id >= 8 && id <= 10 ? sin(PI * clamp(u * 1.32)) ** 0.68 : 0;
  const tilt = spin
    ? smooth(u * 1.52) * TAU + 0.63 * smooth((u - 0.6) * 4)
    : roll
      ? TAU * smooth(u)
      : 0;
  const hop = fast ? 12 : 6,
    lift = walk
      ? hop * abs(step)
      : id === 10
        ? 20 * punch
        : id === 4
          ? 10 * abs(breathe)
          : roll
            ? 21 * pulse
            : spin
              ? 16 * pulse
              : id === 7
                ? 9 * pulse
                : 0;
  const joints = [];
  const hx = side * (walk ? 32 : 15) + stretch * 14 + lie * 15,
    hy =
      -16 +
      lie * 40 +
      stretch * 32 +
      (walk ? 4 : 0) +
      (id === 0 ? breathe * 2 : 0) -
      punch * 4 -
      pet * 7;
  const bx = -side * (walk ? 20 : 11) - lie * 20,
    by = 33 + 7 * lie - stretch * 18 + 2 * breathe;
  const headTurn =
    (id === 0 ? 0.068 * sin(a) : 0) +
    pet * sin(a * 2) * 0.24 +
    step * 0.055 +
    punch * (id === 8 ? 0.12 : -0.12) +
    lie * 0.09;
  const S = size / 190,
    W = 3.1;
  c.save();
  c.translate(X, Y);
  c.scale(S, S);
  if (!opts.head)
    ellipse(c, 0, 76, 58 + side * 8 - lift * 0.45, 7, "#6e482b21");
  c.translate(0, -lift);
  c.rotate(tilt);
  c.scale(dir, 1);
  const tail = () => {
    let wag = sin(a * 0.999) * 10;
    const shape =
      lie > 0.8
        ? "M-46 35C-87 10 -85 65 -34 69Q-20 71 -6 68"
        : "M" +
          (bx - 18) +
          " " +
          (by + 8) +
          " C" +
          (bx - 68) +
          " " +
          (by + 18) +
          " " +
          (-62 - side * 28) +
          " " +
          (-25 + wag) +
          " " +
          (-72 - side * 16) +
          " " +
          (-24 + wag) +
          " Q" +
          (-85 - side * 16) +
          " " +
          (-23 + wag) +
          " " +
          (-81 - side * 16) +
          " " +
          (-8 + wag);
    line(c, shape, edge, 23);
    line(c, shape, calico ? "#4f4540" : fur, 17);
    c.save();
    c.setLineDash([7, 12]);
    line(c, shape, calico ? "#352d2c" : mark, 16);
    c.restore();
    if (lie < 0.8)
      ellipse(c, -81 - side * 16, -8 + wag, 8, 8, black ? mark : white);
    else ellipse(c, -6, 68, 8, 8, black ? mark : white);
  };
  function paw(px, py, baseX, baseY, lifted = false, behind = false) {
    joints.push([px, py]);
    let col = behind ? mark : fur;
    let shape =
      "M" +
      baseX +
      " " +
      baseY +
      " Q" +
      (baseX * 0.75 + px * 0.25) +
      " " +
      (py - 4) +
      " " +
      px +
      " " +
      py;
    line(c, shape, edge, 24);
    line(c, shape, col, 18);
    ellipse(
      c,
      px,
      py,
      lifted ? 15 : 12,
      lifted ? 16 : 9,
      black ? fur : white,
      edge,
      2.6,
    );
    if (lifted) {
      ellipse(c, px, py + 4, 6, 5, "#f98f91");
      for (let j = -1; j <= 1; j++)
        ellipse(c, px + j * 6, py - 4 - (j === 0 ? 2 : 0), 2.5, 3, "#f98f91");
    } else {
      for (let j of [-1, 1])
        line(c, "M" + (px + 3 * j) + " " + (py + 5) + "v2", edge, 1.6);
    }
  }
  function torso() {
    if (lie < 0.8) tail();
    for (let j of [-1, 1]) {
      let stride = fast ? cos(a) * j : step * j;
      let dx =
        bx +
        (sit ? 31 : 25) * j -
        side * 6 +
        (walk ? (fast ? 20 : 12) * stride : 0);
      paw(
        dx,
        65 + lift - Math.max(0, stride) * 24 - lie * 8,
        bx + j * 18,
        by + 6,
        false,
        walk && j === -1,
      );
    }
    ellipse(
      c,
      bx,
      by,
      39 + side * 11 + stretch * 8,
      32 - lie * 7,
      fur,
      edge,
      W,
    );
    if (!back) ellipse(c, bx + 6 * side, by + 7, 25, 22 - lie * 5, white);
    if (calico) ellipse(c, bx - 23, by - 2, 13, 17, "#494042");
    if (walk || back) {
      for (let j = 0; j < 3; j++)
        ellipse(c, bx - 16 + j * 13, by - 17, 3.4, 8, mark, null, 0, -0.2);
    }
  }
  function face() {
    c.save();
    c.translate(hx, hy);
    c.rotate(headTurn);
    const shape =
      "M-54 -15 Q-59 -36 -53 -60 Q-51 -69 -43 -65 Q-28 -58 -18 -47 Q1 -51 19 -47 Q37 -63 48 -65 Q55 -66 56 -54 Q59 -31 54 -14 C76 31 40 45 0 45 C-42 45 -75 28 -54 -15Z";
    path(c, shape, fur, edge, W);
    c.save();
    c.clip(new Path2D(shape));
    if (calico) {
      path(c, "M-76 -80H-1Q-7 -21 -24 -14Q-54 -4 -68 7Z", "#f29249");
      path(c, "M8 -77H74V10Q22 0 8 -77", "#4b4344");
    }
    if (!black && !back)
      path(c, "M-71 11Q-49 25 -23 15Q0 -2 23 15Q51 25 71 11V56H-71Z", white);
    if (!calico)
      for (let j = -1; j <= 1; j++) {
        ellipse(
          c,
          j * 14,
          -45,
          4.5,
          j === 0 ? 18 : 14,
          mark,
          null,
          0,
          -j * 0.27,
        );
      }
    for (let j of [-1, 1]) {
      c.save();
      c.scale(j, 1);
      if (!back)
        path(
          c,
          "M30 -41 Q39 -51 48 -55 Q51 -42 47 -27Z",
          black ? "#c88087" : "#ffaaa0",
        );
      for (let k = 0; k < 2; k++)
        ellipse(
          c,
          55,
          -5 + k * 10,
          10,
          3.1,
          calico ? "#cf7942" : mark,
          null,
          0,
          0.18 - k * 0.28,
        );
      c.restore();
    }
    c.restore();
    if (!back) {
      c.translate(side * 10, sin(angle) * 2);
      let blink =
        (id === 0 && u > 0.77 && u < 0.81) ||
        lie > 0.66 ||
        pet > 0.23 ||
        id === 13 ||
        (id === 14 && u < 0.62) ||
        (id === 7 && u < 0.55);
      for (let j of [-1, 1]) {
        let x = j * (23 - side * 3),
          y = 1;
        if (spin && u > 0.62) {
          c.save();
          c.translate(x, y);
          c.beginPath();
          for (let i = 0; i < 14; i += 0.17)
            c.lineTo(cos(i) * i * 0.74, sin(i) * i * 0.74);
          paint(c, null, black ? "white" : ink, 3);
          c.restore();
        } else if (blink) {
          line(
            c,
            "M" + (x - 9) + " 2q9 " + (lie > 0.5 ? "9" : "-12") + " 18 0",
            black ? "#fff5d9" : ink,
            3.6,
          );
        } else {
          c.save();
          c.translate(x, y);
          c.scale(j === 1 ? 1 - side * 0.22 : 1, 1);
          ellipse(
            c,
            0,
            0,
            11.9,
            14,
            black ? "#ffda70" : "#fff6db",
            black ? "#151423" : edge,
            2,
          );
          ellipse(c, 1.1 * side, 0, 10.8, 12.8, iris);
          ellipse(c, 1.3 * side, -1.5, black ? 7.7 : 9.9, 11.5, "#261f25");
          ellipse(c, -3, -6.4, 4.1, 4.1, "#fff");
          ellipse(c, 4.2, 3, 1.9, 1.9, "#fff6dc");
          c.restore();
        }
        ellipse(c, j * 35, 14, 7, 3.7, black ? "#c77680" : "#ff9d92");
        for (let k of [-1, 1]) {
          let x1 = j * 42 - side * 7;
          line(
            c,
            "M" + x1 + " " + (17 + k * 3) + "l" + j * 16 + " " + k * 4,
            black ? "#ad9b9c" : edge,
            1.6,
          );
        }
      }
      let mouth = black ? "#ffe5d7" : ink;
      if (id === 14 || (id === 7 && u < 0.62)) {
        let op = id === 14 ? sin(PI * clamp(u * 1.4)) : pulse;
        ellipse(c, 0, 19, 6, 2 + 10 * op, "#662f38", mouth, 2);
        ellipse(c, 0, 20 + 6 * op, 4.3, 1 + 3 * op, "#ff9c9d");
      }
      line(c, "M-9 15Q-6 21 0 15Q6 21 9 15", mouth, 2.4);
      path(
        c,
        "M-4 10Q0 8 4 10Q4 13 0 14Q-4 13 -4 10",
        "#ff9893",
        black ? "#f89b98" : edge,
        1.6,
      );
    }
    c.restore();
  }
  if (opts.head) {
    c.translate(-hx, -hy + 8);
    face();
    c.restore();
    return;
  }
  if (back) face();
  function arms() {
    for (let j of [-1, 1]) {
      let reach =
        (j * dir < 0 && id === 8) || (j * dir > 0 && id === 9) || id === 10
          ? punch
          : 0;
      let stride = walk ? -step * j : 0;
      let px =
        hx +
        j * (sit ? 13 : 18) +
        stride * (fast ? 25 : 13) +
        reach * j * 25 +
        stretch * (12 + j * 16);
      let py =
        66 +
        lift -
        Math.max(0, stride) * 25 -
        reach * (id === 10 ? 78 : 69) -
        stretch * 2;
      if (id === 4) {
        py = 40 + j * breathe * 15;
        px += cos(a) * 10;
      }
      if (opts.drag) {
        px = hx + j * 28;
        py = 45 + step * j * 6;
      }
      paw(
        px,
        py,
        hx + 13 * j,
        30 + lie * 16,
        reach > 0.22 || id === 4 || opts.drag,
      );
    }
  }
  if (back) arms();
  torso();
  if (!back && punch < 0.05 && !opts.drag && id !== 4) arms();
  if (!back && lie < 0.35 && stretch < 0.4) {
    line(c, "M" + (hx - 24) + " " + (hy + 39) + "q24 16 48 0", "#c84c39", 8);
    ellipse(c, hx, hy + 52, 7.4, 7.4, "#ffc94e", edge, 2);
    line(c, "M" + (hx - 5) + " " + (hy + 52) + "h10", edge, 1.6);
    ellipse(c, hx, hy + 54, 1.65, 1.65, edge);
  }
  if (!back) face();
  if (!back && (punch >= 0.05 || opts.drag || id === 4)) arms();
  if (lie >= 0.8) tail();
  c.restore();
  c.save();
  c.translate(X, Y);
  c.scale(S, S);
  if (id === 6) {
    label(c, "z", 53, -38 + 5 * breathe, 20, edge);
    label(c, "Z", 69, -56 + 6 * breathe, 27, edge);
  }
  if (id === 4) {
    for (let i = 0; i < 8; i++)
      ellipse(
        c,
        cos((i * PI) / 4 + a) * 16,
        -99 + sin((i * PI) / 4 + a) * 16,
        3.4,
        3.4,
        "rgba(220,102,44," + (0.15 + 0.11 * i) + ")",
      );
  }
  if (id === 12 || id === 14) {
    c.save();
    c.translate(60, -62 - pulse * 22);
    c.scale(0.6 + pulse * 0.65, 0.6 + pulse * 0.65);
    path(c, "M0 12C-28 -6 -9 -19 0 -7C9 -19 28 -6 0 12", "#fa7d79");
    c.restore();
  }
  if (id === 11 || id === 10 || id === 7) {
    for (let j of [-1, 1])
      spark(c, 65 * j + 6 * breathe, -60 + j * 16, 10, "#ef9f28");
  }
  if (opts.bones) {
    c.rotate(tilt);
    c.scale(dir, 1);
    c.translate(0, -lift);
    let pts = [
      [hx, hy],
      [bx, by],
      ...joints,
      ...[-46, 46].map((d) => [
        hx + d * cos(headTurn) + 47 * sin(headTurn),
        hy + d * sin(headTurn) - 47 * cos(headTurn),
      ]),
    ];
    for (let [i, j] of [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [0, 6],
      [0, 7],
    ])
      line(c, "M" + pts[i].join(" ") + "L" + pts[j].join(" "), "#129698", 2);
    for (let [x, y] of pts) ellipse(c, x, y, 3.6, 3.6, "#fff", "#129698", 1.7);
  }
  c.restore();
}
function yarn(c, x, y, r, angle) {
  c.save();
  c.translate(x, y);
  c.scale(r / 32, r / 32);
  ellipse(c, 0, 29, 37, 6, "#73433d25");
  line(c, "M-5 25 Q29 48 45 30T80 29", "#bf514a", 4.5);
  line(c, "M-5 24 Q29 47 45 29T80 28", "#ff9280", 2);
  c.rotate(angle);
  ellipse(c, 0, 0, 31, 31, "#fc9280", "#983f39", 2.5);
  c.clip();
  for (let i = -6; i < 7; i++) {
    let v = i * 6;
    line(c, "M-36 " + v + "q36 22 77 -13", "#c75246", 2.4);
  }
  path(c, "M-35 3Q-11 -13 0 -36H39Q14 2 -23 32Z", "#fa7e70", "#b24940", 2);
  for (let i = 0; i < 6; i++)
    line(
      c,
      "M" + (-40 + i * 5) + " " + (9 + i * 5) + "q37 -29 47 -56",
      "#ffb09a",
      2,
    );
  c.restore();
}
