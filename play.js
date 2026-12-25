"use strict";
const $ = (id) => document.getElementById(id);
const stage = $("stage"),
  hero = $("hero"),
  tips = [
    "移动鼠标，快一点它就会跑",
    "按鼠标左键",
    "按鼠标右键",
    "按下滚轮或同时按左右键",
    "按住毛线球拖动，松开会滚一会儿",
    "点击切换等待动画",
    "上下滚动滚轮",
    "双击空白处，或按 M",
    "小幅左右晃动鼠标",
    "大幅快速来回甩动",
    "停一会儿，它会坐下、趴下、睡着",
  ];
const tricks = [
    "走一走",
    "左键",
    "右键",
    "中键",
    "拖毛线",
    "加载",
    "滚轮",
    "喵一声",
    "轻轻晃",
    "用力晃",
    "睡觉",
  ],
  ids = [1, 8, 9, 10, 2, 4, 15, 14, 12, 11, 6];
let w,
  h,
  px,
  py,
  x,
  y,
  tx,
  ty,
  ball = {},
  drag = false,
  here = false,
  engaged = false,
  paused = false,
  inSheet = false,
  asCursor = true,
  sound = false;
let active = -1,
  since = 0,
  duration = 0,
  stamp = 0,
  angle = PI / 2,
  manual = -1,
  loading = false,
  hover = -1,
  scrollWay = 1,
  last = 0,
  burst = 0,
  lastShake = 0,
  turns = [],
  sign = 0,
  peak = 0,
  dist = 0,
  lastX = 0,
  lastY = 0,
  lap = 0,
  wasSleeping = false,
  gait = 0;
const now = () => performance.now() / 1000;
const audios = [new Audio("assets/mew.mp3"), new Audio("assets/purr.mp3")];
function hush() {
  audios.forEach((a) => a.pause());
}
function noise(i) {
  if (!sound || paused) return;
  hush();
  let a = audios[i];
  a.currentTime = 0;
  a.volume = i ? 0.58 : 0.43;
  a.play().catch(() => {
    $("help").textContent = "请检查浏览器的声音权限";
  });
}
function soundBtn() {
  $("sound").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="' +
    (sound ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6") +
    '"/></svg>';
  $("sound").title = sound ? "关闭声音" : "开启声音";
  $("sound").setAttribute("aria-label", $("sound").title);
  $("sound").setAttribute("aria-pressed", sound);
}
$("sound").onclick = () => {
  sound = !sound;
  soundBtn();
  if (sound) {
    if (!inSheet) {
      cancelAction();
      act(14);
    } else noise(0);
  } else hush();
  save();
};
function button(parent, name, fn, tip) {
  let b = document.createElement("button");
  b.textContent = name;
  b.onclick = fn;
  b.title = tip || name;
  $(parent).append(b);
  return b;
}
function badgeCanvas(b) {
  let v = document.createElement("canvas");
  b.prepend(v);
  return v;
}
const heads = colors.slice(0, 4).map(([name], i) => {
  let b = button("skins", "", () => choose(i), name);
  b.className = "skin";
  b.setAttribute("aria-label", name);
  let s = document.createElement("span");
  s.textContent = name;
  b.append(s);
  return badgeCanvas(b);
});
$("skins").insertAdjacentHTML(
  "beforeend",
  '<input type="color" id="dye" title="自选毛色" aria-label="自选毛色" value="#b597cc">',
);
function tint(v) {
  colors[4][1] = v;
  colors[4][2] =
    "#" +
    v
      .slice(1)
      .match(/../g)
      .map((n) =>
        Math.round(parseInt(n, 16) * 0.72)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
}
$("dye").oninput = (e) => {
  tint(e.target.value);
  choose(4);
};
function save() {
  try {
    localStorage.setItem(
      "miaoprefs-v1",
      JSON.stringify([skin, $("size").value, asCursor, sound, $("dye").value]),
    );
  } catch {}
}
function setMode(v) {
  asCursor = v;
  stage.classList.toggle("replace", v && !paused);
  $("asCursor").setAttribute("aria-pressed", v);
  $("asPet").setAttribute("aria-pressed", !v);
  save();
}
$("asCursor").onclick = () => setMode(true);
$("asPet").onclick = () => setMode(false);
function choose(i) {
  skin = i;
  heads.forEach((v, n) => v.parentNode.setAttribute("aria-pressed", i === n));
  $("name").textContent = colors[i][0] + " · " + (paused ? "暂停中" : "陪你玩");
  kitten(surface($("logo"), 50, 50), 25, 25, 67, 0, 0.1, PI / 2, i, {
    head: true,
  });
  drawIcons();
  if (inSheet) makeStrip();
  save();
}
function pauseBtn() {
  $("pause").innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="' +
    (paused ? "M6 4L20 12 6 20Z" : "M6 5h3v14H6zM15 5h3v14h-3z") +
    '"/></svg>' +
    (paused ? "继续" : "暂停");
}
function toggle() {
  delete stage.dataset.frozen;
  if (inSheet) {
    playClip(!running);
    return;
  }
  paused = !paused;
  drag = false;
  here = false;
  turns = [];
  cancelAction();
  stamp = now();
  setMode(asCursor);
  pauseBtn();
  hush();
  $("name").textContent =
    colors[skin][0] + " · " + (paused ? "暂停中" : "陪你玩");
  $("tip").textContent = paused ? "按 Esc 继续" : "动动鼠标，或拖一下毛线球";
  $("tip").style.opacity = paused || !engaged ? "1" : "0";
  stage.style.touchAction = paused ? "auto" : "none";
}
$("pause").onclick = toggle;
function reset() {
  w = stage.clientWidth;
  h = stage.clientHeight;
  if (!w || !h) return;
  x = px = tx = w * 0.5;
  y = py = ty = h * 0.49;
  here = drag = engaged = false;
  angle = PI / 2;
  ball = {
    x: w * 0.22,
    y: h * 0.67,
    r: clamp(w * 0.034, 20, 34),
    vx: 0,
    vy: 0,
    rot: 0,
  };
  stamp = now();
  turns = [];
  sign = 0;
  dist = 0;
  wasSleeping = false;
  cancelAction();
  $("letter").hidden = true;
  $("tip").style.opacity = 1;
  $("now").textContent = "";
}
$("reset").onclick = () => {
  if (paused) toggle();
  reset();
};
$("size").oninput = () => {
  engaged = true;
  $("tip").style.opacity = 0;
  stamp = now();
  save();
};
$("memo").onclick = () => {
  $("letter").hidden = !$("letter").hidden;
  if (!paused) {
    cancelAction();
    act(14);
  }
};
$("letter").querySelector("button").onclick = () => {
  $("letter").hidden = true;
};
function clearOn() {
  for (let b of $("tricks").children) b.classList.remove("on");
}
function cancelAction() {
  active = manual = -1;
  loading = false;
  clearOn();
  hush();
  $("tricks").children[5]?.setAttribute("aria-pressed", "false");
}
function act(id, len = times[id], idx = -1) {
  active = id;
  duration = len;
  since = stamp = now();
  manual = idx;
  angle = PI / 2;
  clearOn();
  let j = idx >= 0 ? idx : ids.indexOf(id);
  if (j >= 0) $("tricks").children[j].classList.add("on");
  if (id === 14 || id === 12) noise(id === 14 ? 0 : 1);
}
function demo(i) {
  if (paused) toggle();
  const was = loading;
  cancelAction();
  stamp = now();
  engaged = true;
  here = false;
  drag = false;
  wasSleeping = false;
  $("tip").style.opacity = 0;
  if (i === 5 && was) return;
  if (i === 5) {
    loading = true;
    $("tricks").children[5].setAttribute("aria-pressed", "true");
  }
  tx = w / 2;
  ty = h * 0.48;
  scrollWay = 1;
  act(
    ids[i],
    i === 5 ? Infinity : i === 0 || i === 4 ? 3 : i === 10 ? 4 : times[ids[i]],
    i,
  );
}
const thumbs = tricks.map((name, i) => {
  let b = button("tricks", name, () => demo(i), tips[i]);
  b.onpointerenter = b.onfocus = () => {
    hover = i;
    $("help").textContent = tips[i];
  };
  b.onpointerleave = b.onblur = () => {
    hover = -1;
    $("help").textContent = "点下方小猫预览动作 · 也可以直接用鼠标操作";
    drawIcons();
  };
  return badgeCanvas(b);
});
function icon(i, t) {
  let c = surface(thumbs[i], 90, 90),
    id = ids[i];
  let size = i === 5 ? 67 : 76,
    ang = i === 0 || i === 4 ? 0 : PI / 2;
  kitten(
    c,
    i === 4 ? 37 : 45,
    i === 5 ? 55 : 47,
    i === 4 ? 65 : size,
    id,
    t,
    ang,
    skin,
    { drag: i === 4 },
  );
  if (i === 4) yarn(c, 66, 67, 12, t * 2);
}
function drawIcons() {
  thumbs.forEach((v, i) =>
    icon(
      i,
      [0.2, 0.32, 0.32, 0.31, 0.27, 0.18, 0.37, 0.31, 0.34, 0.65, 0.25][i] *
        times[ids[i]],
    ),
  );
}
function pointer(e) {
  let r = stage.getBoundingClientRect();
  px = e.clientX - r.left - 1;
  py = e.clientY - r.top - 1;
  here = true;
  engaged = true;
  $("tip").style.opacity = 0;
}
function detectShake(s) {
  let dx = px - lastX,
    dy = py - lastY;
  lastX = px;
  lastY = py;
  let d = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
  if (abs(d) < 1) return;
  if (turns.length && s - turns.at(-1).t > 0.45) {
    turns = [];
    dist = 0;
  }
  if (Math.sign(d) === sign) {
    dist += abs(d);
    return;
  }
  if (dist > 13) turns.push({ t: s, d: Math.min(dist, 300) });
  turns = turns.filter((v) => s - v.t < 0.8).slice(-5);
  dist = abs(d);
  sign = Math.sign(d);
  if (turns.length >= 4 && s - lastShake > 1 && active !== 11) {
    let moves = turns
        .slice(-4)
        .map((v) => v.d)
        .sort((a, b) => a - b),
      amplitude = (moves[1] + moves[2]) * 0.5;
    if (amplitude > 98 || (amplitude > 68 && s - turns.at(-4).t < 0.34)) {
      act(11);
      lastShake = s;
      turns = [];
    } else if (active !== 11) {
      act(12);
      lastShake = s - 0.5;
      turns = [];
    }
  }
}
stage.onpointerenter = (e) => {
  if (paused) return;
  pointer(e);
  stamp = now();
  lastX = px;
  lastY = py;
  dist = 0;
  turns = [];
  sign = 0;
};
stage.onpointermove = (e) => {
  if (paused) return;
  let s = now(),
    a = px,
    b = py;
  pointer(e);
  if (
    Math.hypot(px - lastX, py - lastY) > Math.max(w * 0.38, 240) &&
    !turns.length
  ) {
    lastX = px;
    lastY = py;
    dist = 0;
    sign = 0;
  }
  if (manual >= 0 && !loading) {
    if (manual === 10) wasSleeping = true;
    cancelAction();
  }
  if (wasSleeping && !loading) {
    wasSleeping = false;
    act(7, 1.05);
  }
  stamp = s;
  if (drag) {
    ball.vx = clamp((px - a) * 50, -850, 850);
    ball.vy = clamp((py - b) * 50, -850, 850);
    ball.rot += (px - a) / ball.r;
    ball.x = clamp(px, ball.r, w - ball.r);
    ball.y = clamp(py, ball.r, h - ball.r);
    return;
  }
  if (!loading && active !== 7 && active !== 15) detectShake(s);
};
stage.onpointerleave = () => {
  if (!drag) here = false;
};
stage.oncontextmenu = (e) => {
  if (!paused && !e.target.closest("button")) e.preventDefault();
};
stage.onauxclick = (e) => {
  if (!paused) e.preventDefault();
};
stage.onpointerdown = (e) => {
  if (paused || e.target.closest("button,#letter")) return;
  e.preventDefault();
  pointer(e);
  wasSleeping = false;
  turns = [];
  cancelAction();
  if (e.button === 0 && Math.hypot(px - ball.x, py - ball.y) < ball.r + 13) {
    drag = true;
    stage.setPointerCapture(e.pointerId);
    stamp = now();
    ball.vx = ball.vy = 0;
  } else
    act(
      e.button === 1 || e.buttons === 3
        ? 10
        : e.button === 2 || e.ctrlKey
          ? 9
          : 8,
    );
};
stage.onmousedown = (e) => {
  if (!paused && e.button === 1) e.preventDefault();
  if (!paused && e.buttons === 3) act(10);
};
stage.onpointerup = stage.onpointercancel = (e) => {
  if (drag) {
    drag = false;
    stamp = now();
    if (stage.hasPointerCapture(e.pointerId))
      stage.releasePointerCapture(e.pointerId);
  }
  if (e.pointerType === "touch") here = false;
};
stage.ondblclick = (e) => {
  if (!paused && !e.target.closest("button,#letter")) {
    cancelAction();
    act(14);
  }
};
stage.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || e.metaKey || paused || drag) return;
    e.preventDefault();
    pointer(e);
    if (active !== 15 || now() - since > 0.94) {
      cancelAction();
      scrollWay = e.deltaY < 0 ? -1 : 1;
      act(15);
    }
  },
  { passive: false },
);
window.addEventListener("blur", () => {
  drag = here = false;
  hush();
});
function render(s, dt) {
  let c = surface(hero, w, h),
    r = ball.r;
  if (!drag && !paused) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.rot += (ball.vx * dt) / r;
    if (ball.x < r || ball.x > w - r) ball.vx *= -0.62;
    if (ball.y < r || ball.y > h - r) ball.vy *= -0.62;
    ball.x = clamp(ball.x, r, w - r);
    ball.y = clamp(ball.y, r, h - r);
    ball.vx *= Math.exp(-dt * 3.2);
    ball.vy *= Math.exp(-dt * 3.2);
  }
  if (!paused && active >= 0 && s - since > duration) {
    if (manual === 10) stamp = s - 10;
    else stamp = s;
    cancelAction();
  }
  let idle = s - stamp,
    tm = s - since;
  let sz = clamp(
    !engaged || manual >= 0
      ? Math.max(+$("size").value, Math.min(214, w * 0.4, h * 0.54))
      : +$("size").value,
    38,
    Math.min(w * 0.49, h * 0.57),
  );
  if (here && manual < 0 && !paused) {
    tx = px + (px > w - sz * 0.94 ? -1 : 1) * sz * (asCursor ? 0.34 : 0.72);
    ty = py + (asCursor ? sz * 0.33 : sz * 0.26);
  }
  if (manual === 0 || manual === 4) {
    tx = w * 0.5 + Math.min(180, w * 0.21) * sin((tm * TAU) / 3);
    ty = h * 0.5 + 18 * cos((tm * TAU) / 3);
    if (manual === 4) {
      ball.x = tx + sz * 0.31;
      ball.y = ty + sz * 0.24;
      ball.rot = tx / r;
      ball.vx = ball.vy = 0;
    }
  }
  if (drag) {
    tx = ball.x + (ball.x > w * 0.72 ? 1 : -1) * sz * 0.22;
    ty = ball.y - sz * 0.26;
  }
  tx = clamp(tx, sz * 0.49, w - sz * 0.49);
  ty = clamp(ty, sz * 0.51, h - sz * 0.43);
  let vx = tx - x,
    vy = ty - y,
    dist = Math.hypot(vx, vy),
    q =
      1 -
      Math.exp(
        -dt / (drag ? 0.07 : manual >= 0 ? 0.105 : asCursor ? 0.028 : 0.086),
      );
  x += vx * q;
  y += vy * q;
  const speed = (dist * q) / Math.max(0.001, dt);
  if (speed > 42 && active < 0)
    angle = (Math.round((Math.atan2(vy, vx) * 4) / PI) * PI) / 4;
  if (speed < 8 && idle > 0.25 && active < 0) angle = PI / 2;
  let id =
    active >= 0
      ? active
      : drag
        ? 2
        : !engaged
          ? 0
          : speed > 570
            ? 2
            : speed > 17
              ? 1
              : idle > 6.3
                ? 6
                : idle > 4.9
                  ? 5
                  : idle > 1.8
                    ? 3
                    : 0;
  if (id === 6) wasSleeping = true;
  if (id === 1 || id === 2) gait += dt * clamp(speed / 390, 0.7, 1.9);
  else gait = 0;
  let time =
    active === 7
      ? (tm * times[7]) / duration
      : active >= 0
        ? tm
        : id === 5
          ? idle - 4.9
          : id === 1 || id === 2
            ? gait
            : s;
  if (id === 15 && scrollWay < 0) time = times[15] - time;
  if (id === 0 && idle > 0.1) angle = PI / 2;
  if (manual === 0 || manual === 4) angle = cos((tm * TAU) / 3) > 0 ? 0 : PI;
  if (!paused)
    kitten(c, x, y, sz, id, time, angle, skin, { drag: drag || manual === 4 });
  yarn(c, ball.x, ball.y, r, ball.rot);
  if (!engaged && !paused) {
    label(c, "拖动我", ball.x, ball.y + r + 25, 13, "#ac745e");
    spark(c, x + sz * 0.36, y - sz * 0.3, 9 + sin(s * 3) * 2, "#ffc056");
    spark(c, x - sz * 0.4, y - sz * 0.14, 6, "#ffc056");
  }
  if (here && asCursor && !paused) {
    ellipse(c, px, py, 4.3, 4.3, "#51392d", "#fffdf6", 1.8);
    ellipse(c, px, py, 1.7, 1.7, "#ffac6e");
  }
  let note = paused
    ? "已暂停"
    : !engaged
      ? ""
      : drag || manual === 4
        ? "抱住毛线球"
        : actions[id];
  if ($("now").textContent !== note) $("now").textContent = note;
}

let clip = 1,
  phase = 0,
  heading = 2,
  rate = 1,
  running = true,
  bones = false,
  count = 16,
  shown = -1;
const setActive = (key, i) =>
  [...$(key).children].forEach((b, n) => b.classList.toggle("active", i === n));
function playClip(v) {
  running = v;
  if (!v) hush();
  $("run").textContent = v ? "Ⅱ" : "▶";
  $("run").setAttribute("aria-label", v ? "暂停动画" : "播放动画");
  $("pause").innerHTML = v ? "Ⅱ　暂停" : "▶　继续";
}
function makeStrip() {
  count = [32, 16, 12, 24, 20, 18, 32, 24, 12, 12, 12, 24, 20, 20, 16, 20][
    clip
  ];
  $("strip").replaceChildren();
  $("scrub").max = count - 1;
  shown = -1;
  for (let i = 0; i < count; i++) {
    let b = button(
      "strip",
      String(i + 1).padStart(2, "0"),
      () => seek(i),
      "第 " + (i + 1) + " 帧",
    );
    let v = badgeCanvas(b);
    kitten(
      surface(v, 80, 80),
      40,
      44,
      clip === 4 ? 55 : 68,
      clip,
      (times[clip] * i) / count,
      (heading * PI) / 4,
    );
  }
}
function selectClip(i) {
  clip = i;
  phase = 0;
  $("clipName").textContent = actions[i] + "  /  " + times[i] + " 秒";
  setActive("clips", i);
  makeStrip();
  playClip(true);
  hush();
  if (clip === 14 || clip === 12) noise(clip === 14 ? 0 : 1);
}
function seek(i) {
  playClip(false);
  phase = ((i + count) % count) / count;
  shown = -1;
}
actions.forEach((v, i) => button("clips", v, () => selectClip(i)));
[5, 6, 7, 4, 2, 0, 3, 2, 1].forEach((n, i) =>
  button(
    "compass",
    [..."↖↑↗←•→↙↓↘"][i],
    () => {
      heading = n;
      setActive("compass", i);
      makeStrip();
    },
    ["左上", "上", "右上", "左", "正面", "右", "左下", "下", "右下"][i],
  ),
);
[0.25, 0.5, 1, 1.5].forEach((n, i) =>
  button("rate", n + "×", () => {
    rate = n;
    setActive("rate", i);
  }),
);
$("bones").onclick = () => {
  bones = !bones;
  $("bones").classList.toggle("active", bones);
  $("bones").textContent = bones ? "隐藏骨架" : "显示骨架";
};
$("back").onclick = () => seek(shown - 1);
$("next").onclick = () => seek(shown + 1);
$("run").onclick = () => playClip(!running);
$("scrub").oninput = (e) => seek(+e.target.value);
function gallery(dt) {
  if (running) phase = (phase + (dt * rate) / times[clip]) % 1;
  let i = Math.floor(phase * count + 0.00001) % count;
  if (i !== shown) {
    $("frame").textContent = i + 1 + " / " + count;
    $("scrub").value = i;
    $("strip").children[shown]?.classList.remove("selected");
    $("strip").children[i].classList.add("selected");
    shown = i;
  }
  let cv = $("preview"),
    pw = cv.clientWidth,
    ph = cv.clientHeight;
  let scale = clamp(+$("size").value / 105, 0.44, 1.07);
  kitten(
    surface(cv, pw, ph),
    pw / 2,
    ph * 0.57,
    Math.min(ph * 0.79, pw * 0.82) * scale,
    clip,
    phase * times[clip],
    (heading * PI) / 4,
    skin,
    { bones },
  );
}
function viewSheet(v) {
  if (v === inSheet) return;
  hush();
  inSheet = v;
  hover = -1;
  $("sheet").classList.toggle("active", v);
  $("play").classList.toggle("active", !v);
  $("stage").hidden = $("tricks").hidden = v;
  $("studio").hidden = $("frames").hidden = !v;
  document.querySelector(".modes").hidden = v;
  $("help").textContent = v
    ? "左右键逐帧 · 空格播放或暂停 · 滑动下方胶片查看各帧"
    : "点下方小猫预览动作 · 也可以直接用鼠标操作";
  if (v) {
    if (paused) {
      inSheet = false;
      toggle();
      inSheet = true;
    }
    setActive("rate", [0.25, 0.5, 1, 1.5].indexOf(rate));
    setActive("compass", [5, 6, 7, 4, 2, 0, 3, 2, 1].indexOf(heading));
    selectClip(clip);
  } else {
    pauseBtn();
    reset();
    drawIcons();
  }
}
$("play").onclick = () => viewSheet(false);
$("sheet").onclick = () => viewSheet(true);
document.onkeydown = (e) => {
  if (e.key === "Escape" && !e.repeat) {
    if (!$("letter").hidden) $("letter").hidden = true;
    else toggle();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input")) return;
  if (!inSheet && e.key.toLowerCase() === "m" && !e.repeat) demo(7);
  if (inSheet && ["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
    if (e.key === " ") playClip(!running);
    else seek(shown + (e.key === "ArrowLeft" ? -1 : 1));
  }
};
function animate(ms) {
  let s = ms / 1000,
    dt = clamp(s - last, 0, 0.05);
  last = s;
  if (inSheet) gallery(dt);
  else {
    if (!paused || !stage.dataset.frozen) {
      render(s, dt);
      if (paused) stage.dataset.frozen = "1";
      else delete stage.dataset.frozen;
    }
    if (hover >= 0 && !paused) icon(hover, s);
  }
  requestAnimationFrame(animate);
}
try {
  let saved = JSON.parse(localStorage.getItem("miaoprefs-v1"));
  if (saved) {
    skin = clamp(+saved[0] || 0, 0, 4);
    $("size").value = saved[1];
    asCursor = !!saved[2];
    sound = !!saved[3];
    $("dye").value = saved[4];
    tint($("dye").value);
  }
} catch {}
heads.forEach((cv, i) =>
  kitten(surface(cv, 40, 40), 20, 21, 51, 0, 0.1, PI / 2, i, { head: true }),
);
reset();
choose(skin);
setMode(asCursor);
soundBtn();
pauseBtn();
new ResizeObserver(() => {
  if (!inSheet && (stage.clientWidth !== w || stage.clientHeight !== h)) {
    reset();
    delete stage.dataset.frozen;
  }
}).observe(stage);
requestAnimationFrame(animate);
