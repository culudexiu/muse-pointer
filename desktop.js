// Muse Pointer — a self-contained, in-memory desktop. Coordinates use a 1200-unit square.
(function (root) {
  "use strict";
  const { Muse } = root.MusePointer;
  const ink = "#28252a",
    accent = "#9d2853",
    pink = "#fac7d5",
    blue = "#2678ea",
    paper = "#f3f2f2",
    white = "#fff",
    gray = "#78767b";
  const cap = (v, l, h) => Math.max(l, Math.min(h, v)),
    inside = (p, x, y, w, h) =>
      p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;
  const phrases = [
    "老板。",
    "嗯嗯。",
    "好的。",
    "老板好。",
    "收到啦。",
    "我在呢。",
    "这就来。",
    "休息一下吧。",
    "一起动一动。",
    "马上就好。",
    "声音刚刚好。",
    "别忘了喝水哦。",
  ];
  const actions = [
    "stand",
    "tap",
    "phone",
    "peace",
    "read",
    "heart",
    "sit",
    "squat",
    "run",
    "dance",
    "volume",
    "swap",
  ];
  const captions = [
    "跟随",
    "左键指向",
    "接电话",
    "中键比耶",
    "滚轮阅读",
    "双击比心",
    "坐下",
    "半蹲",
    "跑步",
    "跳舞",
    "调音量",
    "瑜伽裤",
  ];
  const voices = [5, 2, 3, 4, 9, 0, 7, 1, 6, 8];
  const cells = [
    ...Array.from({ length: 8 }, (_, i) => "step" + i),
    ...Array.from({ length: 4 }, (_, i) => "run" + i),
    ...Array.from({ length: 4 }, (_, i) => "dance" + i),
    "stand",
    "squat",
    "sit",
    "tap",
    "phone",
    "peace",
    "read",
    "heart",
  ];
  const rows = ["打开", "打开方式", "制作副本", "显示简介", "移到废纸篓"];
  const agenda = ["核对演示文稿", "给老板送咖啡", "下午四点，起来动一动"];
  function box(c, x, y, w, h, r, col, stroke) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (col) {
      c.fillStyle = col;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = 1.4;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function dot(c, x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function text(
    c,
    s,
    x,
    y,
    sz = 22,
    col = ink,
    align = "center",
    weight = 500,
    face = '-apple-system,"PingFang SC",sans-serif',
  ) {
    c.fillStyle = col;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.font = weight + " " + sz + "px " + face;
    c.fillText(s, x, y);
  }
  function shadow(c, f, k = 1) {
    c.save();
    c.shadowColor = "#26142430";
    c.shadowBlur = 20 * k;
    c.shadowOffsetY = 7 * k;
    f();
    c.restore();
  }
  function line(c, x, y, X, Y, w, col) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function logo(c, x, y, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    text(c, "M", 0, 0, 54, accent, "left", "italic bold", "Georgia");
    text(c, "✦", 54, -16, 25, accent);
    text(c, "Muse Pointer", 76, 0, 34, ink, "left", 720);
    c.restore();
  }
  const thumb = (i) => [135 + (i % 6) * 186, 895 + Math.floor(i / 6) * 153];
  class Desk {
    constructor(images, say = () => {}) {
      this.images = images;
      this.say = say;
      this.t = 0;
      this.page = 0;
      this.sport = false;
      this.fileList = [
        { x: 1050, y: 190, name: "今日安排.txt", done: [false, false, false] },
      ];
      this.coffee = { x: 811, y: 648 };
      this.pointer = { x: 611, y: 368 };
      this.hero = new Muse(images, 675, 545);
      this.preview = new Muse(images, 0, 0);
      this.hot = "stand";
      this.active = null;
      this.press = -1;
      this.lastMove = 0;
      this.level = 52;
      this.sampleIndex = 0;
      this.size = 217;
      this.frame = 0;
      this.movie = false;
      this.seq = "dance";
      this.playing = true;
      this.speed = 1;
      this.frameTime = 0;
      this.phraseUntil = 0;
      this.volumeUntil = 0;
      this.pulse = -5;
      this.menus = null;
      this.downAt = -1;
      this.hudUntil = 0;
      this.lastVoice = -5;
      this.offset = 0;
      this.shake = 0;
      this.prevDx = 0;
      this.barCache = [];
      this.groups = { step: 8, run: 4, dance: 4 };
    }
    voice(i, force = false) {
      if (!this.level || (!force && this.t - this.lastVoice < 1.45)) return;
      this.lastVoice = this.t;
      this.phrase = phrases[i];
      this.phraseUntil = this.t + (i > 6 ? 1.87 : 1.4);
      this.say(i, this.level, this.t);
    }
    volume(level) {
      this.level = cap(level, 0, 100);
      this.volumeUntil = this.t + 1.85;
      this.hot = "volume";
      if (this.level)
        this.voice(
          [3, 0, 1, 2, 10, 4, 5, 11, 6, 9, 7, 8][this.sampleIndex++ % 12],
          true,
        );
      else this.phraseUntil = 0;
    }
    outfit() {
      this.sport = !this.sport;
      this.hero.sport = this.sport;
      this.hot = "swap";
      this.changeUntil = this.t + 1;
      this.voice(5);
    }
    action(k, talk = true) {
      const a = this.hero;
      this.lastMove = this.t;
      this.hot = k;
      this.menus = null;
      if (k === "swap") {
        this.outfit();
        return;
      }
      if (k === "volume") {
        this.volume(this.level >= 95 ? 30 : this.level + 12);
        return;
      }
      if (["stand", "sit", "squat", "run", "dance"].includes(k)) {
        a.x = cap(a.x, 170, 1030);
        a.y = cap(a.y, 320, 705);
        a.command(k);
        a.startY = a.y;
      } else {
        a.target = null;
        a.action(k, 1.55);
      }
      if (talk && voices[actions.indexOf(k)] !== undefined)
        this.voice(voices[actions.indexOf(k)], true);
    }
    hover() {
      let p = this.pointer,
        m = this.menus;
      if (!m) return -1;
      if (m.sub && inside(p, m.x - 225, m.y + 43, 228, 90))
        return p.y < m.y + 88 ? 5 : 6;
      if (inside(p, m.x, m.y, 249, 220))
        return cap(Math.floor((p.y - m.y) / 44), 0, 4);
      return -1;
    }
    move(x, y) {
      const p = this.pointer,
        dx = x - p.x,
        dy = y - p.y;
      if (Math.hypot(dx, dy) < 0.15) return;
      this.pointer = { x, y };
      this.lastMove = this.t;
      if (this.drag) {
        let d = this.drag,
          o = d.obj;
        if (Math.hypot(x - d.x, y - d.y) > 5) d.moved = true;
        if (d.kind === "volume") {
          this.level = cap(Math.round((658 - y) / 3.2), 0, 100);
          this.volumeUntil = this.t + 2;
        } else if (d.moved) {
          let win = d.kind === "window";
          o.x = cap(x + d.dx, win ? 52 : 112, win ? 682 : 1088);
          o.y = cap(y + d.dy, win ? 121 : 169, win ? 505 : 748);
          this.hot = "drag";
        }
      }
      if (this.menus) {
        let h = this.hover();
        if (h === 1) this.menus.sub = true;
        else if (h >= 0 && h < 5) this.menus.sub = false;
      }
      if (!this.menus && !this.win && !this.drag && !this.movie && !this.page && Math.abs(dx) > 8) {
        if (this.prevDx * dx < 0 && this.t - this.flipAt < 0.32) this.shake++;
        else if (this.t - this.flipAt > 0.38) this.shake = 0;
        this.prevDx = dx;
        this.flipAt = this.t;
        if (this.shake >= 5) {
          this.shake = 0;
          this.action("dance");
          this.shakingUntil = this.t + 1.6;
        }
      }
      if (this.shakingUntil > this.t) return;
      const a = this.hero;
      a.manual = "";
      a.resting = false;
      a.hold = 0;
      this.hot = this.drag?.moved ? "drag" : "stand";
      a.target = null;
    }
    begin(obj, kind) {
      const { x, y } = this.pointer;
      this.drag = {
        kind,
        obj,
        x,
        y,
        dx: obj.x - x,
        dy: obj.y - y,
        moved: false,
      };
    }
    windowFor(f, info = false) {
      this.win = { x: 370, y: 330, f, info };
      this.active = f;
      this.menus = null;
      this.voice(info ? 4 : 2);
    }
    duplicate(f) {
      let n = 1;
      while (this.fileList.some((o) => o.name === "副本 " + n + ".txt")) n++;
      const copy = {
        ...f,
        x: cap(f.x - 25, 120, 1080),
        y: f.y > 590 ? f.y - 141 : f.y + 142,
        name: "副本 " + n + ".txt",
        done: [...f.done],
      };
      this.fileList.push(copy);
      this.active = copy;
      this.voice(4);
    }
    down(button = 0, count = 1) {
      let p = this.pointer,
        { x, y } = p;
      this.shake = 0;
      this.downAt = this.t;
      this.press = button;
      this.shakingUntil = 0;
      this.pulse = this.t;
      this.hudUntil = this.t + 0.48;
      this.lastMove = this.t;
      this.pulseAt = { x, y };
      this.drag = null;
      if (this.menus) {
        let h = this.hover(),
          f = this.menus.file;
        if (h === 1) {
          this.menus.sub = true;
          return;
        }
        this.menus = null;
        if (h === 0 || h === 5 || h === 6) {
          this.windowFor(f);
          if (h === 6) this.win.plain = true;
          return;
        }
        if (h === 2) {
          this.duplicate(f);
          return;
        }
        if (h === 3) {
          this.windowFor(f, true);
          return;
        }
        if (h === 4) {
          this.fileList = this.fileList.filter((a) => a !== f);
          this.active = null;
          if (this.win?.f === f) this.win = null;
          return;
        }
        if (button === 0) return;
      }
      if (inside(p, 709, 55, 426, 59)) {
        this.hero.manual = "";
        this.hero.hold = 0;
        this.page = cap(Math.floor((x - 709) / 142), 0, 2);
        this.phraseUntil = 0;
        this.frameTime = 0;
        this.active = null;
        return;
      }
      if (this.page === 1) {
        const i = Math.floor((y - 157) / 230) * 6 + Math.floor((x - 72) / 176);
        if (inside(p, 72, 157, 1056, 920) && cells[i]) {
          this.frame = i;
          this.playing = false;
          this.page = 2;
          this.seq = cells[i].replace(/\d/g, "");
          this.frameTime = Number(cells[i].slice(-1)) || 0;
        }
        return;
      }
      if (this.page === 2) {
        if (inside(p, 150, 760, 900, 72)) {
          this.seq = ["step", "run", "dance", "sit", "tap"][
            Math.floor((x - 150) / 180)
          ];
          this.frameTime = 0;
          this.playing = true;
        }
        if (inside(p, 180, 870, 840, 78)) {
          const k = Math.floor((x - 180) / 168);
          if (k === 1) this.playing = !this.playing;
          else if (k === 3) this.speed = this.speed === 1 ? 0.5 : 1;
          else if (k === 4) this.outfit();
          else {
            this.playing = false;
            this.frameTime =
              (Math.floor(this.frameTime) +
                (k === 0 ? -1 : 1) +
                this.frames()) %
              this.frames();
          }
        }
        if (inside(p, 180, 975, 840, 95)) {
          this.frameTime = Math.floor(((x - 180) / 840) * this.frames());
          this.playing = false;
        }
        return;
      }
      if (this.volumeUntil > this.t && inside(p, 70, 311, 88, 395)) {
        this.begin({ x, y }, "volume");
        this.volume(cap(Math.round((658 - y) / 3.2), 0, 100));
        return;
      }
      if (inside(p, 42, 820, 1116, 304)) {
        let k = Math.floor((x - 42) / 186) + (y >= 974 ? 6 : 0);
        this.action(actions[k]);
        return;
      }
      if (this.win) {
        let w = this.win,
          X = x - w.x,
          Y = y - w.y;
        if (inside(p, w.x, w.y, 464, w.info ? 242 : 306)) {
          if (X < 49 && Y < 44) {
            this.win = null;
            return;
          }
          if (Y < 44) {
            this.begin(w, "window");
            return;
          }
          if (!w.info && !w.plain && Y > 121 && Y < 274) {
            let i = Math.floor((Y - 121) / 51);
            w.f.done[i] = !w.f.done[i];
            this.voice(4);
          }
          return;
        }
      }
      if (inside(p, this.coffee.x - 55, this.coffee.y - 65, 110, 123)) {
        this.begin(this.coffee, "coffee");
        return;
      }
      const f = [...this.fileList]
        .reverse()
        .find((f) => inside(p, f.x - 69, f.y - 57, 138, 133));
      this.active = f;
      if (f) {
        if (button === 2) {
          this.menus = {
            x: cap(f.x - 251, 282, 892),
            y: cap(f.y + 25, 140, 580),
            file: f,
          };
          return;
        }
        if (count === 2) {
          this.windowFor(f);
          return;
        }
        this.begin(f, "file");
        return;
      }
      if (button === 2) this.action("phone");
      else if (button === 1) this.action("peace");
      else if (count >= 2) this.action("heart");
      else {
        this.hero.manual = "";
        this.hot = "tap";
        this.hero.hold = 0.6;
        this.hero.lastKey = "tap";
      }
    }
    up() {
      if (this.drag?.kind === "coffee" && this.drag.moved) this.voice(11, true);
      if (this.drag?.kind === "volume" && this.drag.moved)
        this.volume(this.level);
      this.drag = null;
      this.press = -1;
      this.hudUntil = this.t + 0.28;
    }
    frames() {
      return this.groups[this.seq] || 1;
    }
    step(dt) {
      this.t += dt;
      if (this.playing)
        this.frameTime =
          (this.frameTime +
            dt * this.speed * (this.seq === "dance" ? 3.6 : 8)) %
          this.frames();
      const a = this.hero,
        p = this.pointer;
      let small =
        this.page ||
        this.menus ||
        (this.win && inside(p, this.win.x - 20, this.win.y - 75, 504, 407));
      let targetSize =
        a.manual && !this.page ? 217 : small ? 119 : p.y > 810 ? 140 : 217;
      this.size += (targetSize - this.size) * Math.min(1, dt * 17);
      if (this.shakingUntil && this.t > this.shakingUntil) {
        a.manual = "";
        this.shakingUntil = 0;
      }
      if (
        !this.page &&
        !this.menus &&
        this.press < 0 &&
        !a.manual &&
        !this.drag &&
        this.t - this.lastMove >= 4.5
      ) {
        a.command("sit");
        a.startX = a.x < 600 ? 344 : 856;
        this.hot = "sit";
      }
      if (a.manual && !this.page) {
        a.step(dt, 1200, 810, this.size);
        return;
      }
      let s = this.size;
      let dir = p.x > 670 ? -1 : p.x < 530 ? 1 : a.face || 1;
      if (p.y > 800) dir = p.x > 600 ? -1 : 1;
      if (this.menus) {
        dir = p.x > this.menus.x + 149 ? 1 : -1;
        if (p.x < 290) dir = -1;
      }
      if (this.win && small && !this.menus)
        dir = p.x > this.win.x + 235 ? 1 : -1;
      if (this.page) dir = p.x > 600 ? 1 : -1;
      if (this.drag?.moved) dir = p.x > 600 ? -1 : 1;
      dir = p.x < 110 ? 1 : p.x > 1090 ? -1 : dir;
      a.face = dir;
      const reach = this.sport ? 0.374 : 0.322,
        fy = this.sport ? 0.827 : 0.845;
      let aim =
        this.press !== -1 ||
        this.menus ||
        this.drag ||
        this.hot === "tap" ||
        small ||
        (this.active &&
          inside(p, this.active.x - 64, this.active.y - 58, 128, 130));
      let tx = cap(p.x + dir * s * reach, 48 + s * 0.31, 1152 - s * 0.31),
        ty = cap(p.y + fy * s, 49 + s, 1144);
      if (this.win?.info && small && !this.menus && p.x < this.win.x + 200)
        tx = this.win.x - s * reach;
      if (this.menus && this.hover() >= 0) {
        let m = this.menus,
          sub = this.hover() > 4;
        if (sub || p.x < m.x + 155) {
          tx = (sub ? m.x - 222 : m.x) - s * reach - 7;
          dir = -1;
        } else {
          tx = m.x + 249 + s * reach + 5;
          dir = 1;
        }
        tx = cap(tx, 87, 1110);
      }
      if (this.page === 2 && p.y > 730) {
        ty = p.y - 28;
        tx = p.x < 630 ? Math.min(p.x,395) : Math.max(p.x,805);
      }
      if (p.y > 810 && !this.page) {
        ty = 795;
        tx = cap(p.x, 156, 1044);
      }
      if (a.hold && a.lastKey !== "tap") {
        tx = a.x;
        ty = a.y;
      }
      let dx = tx - a.x,
        dy = ty - a.y,
        d = Math.hypot(dx, dy),
        r = Math.min(d, dt * (d * 12 + 310));
      if (d > 0.01) {
        a.x += (dx * r) / d;
        a.y += (dy * r) / d;
      }
      a.hold = Math.max(0, a.hold - dt);
      if (d > 7) {
        a.phase = (a.phase + (r / s) * 0.8) % 1;
        a.pose =
          d > 152 && !small
            ? "run" + (Math.floor(this.t * 10) % 4)
            : "step" + Math.floor(a.phase * 8);
        a.facing = dx < 0 ? 1 : -1;
      } else {
        a.facing = dir;
        a.pose = a.hold ? a.lastKey : aim ? "tap" : "stand";
        if (a.pose !== "tap") a.facing = 1;
      }
      a.pin = p;
      a.fx = this.t - this.pulse;
    }
    sprite(c, pose, x, y, size, sport = this.sport) {
      const a = this.preview;
      a.x = x;
      a.y = y;
      a.sport = sport;
      a.pose = pose;
      a.facing = 1;
      a.draw(c, size, false);
    }
    drawFile(c, f) {
      const { x, y } = f,
        sel = this.active === f;
      if (sel) box(c, x - 48, y - 57, 96, 104, 13, "#0001");
      shadow(
        c,
        () => box(c, x - 33, y - 46, 66, 84, 6, white, "#d6d4d6"),
        0.45,
      );
      c.fillStyle = paper;
      c.beginPath();
      c.moveTo(x + 15, y - 48);
      c.lineTo(x + 35, y - 48);
      c.lineTo(x + 35, y - 28);
      c.fill();
      c.beginPath();
      c.moveTo(x + 15, y - 46);
      c.lineTo(x + 33, y - 28);
      c.lineTo(x + 15, y - 28);
      c.fillStyle = "#dfdcde";
      c.fill();
      for (let i = 0; i < 3; i++)
        line(
          c,
          x - 21,
          y - 14 + i * 8,
          x + 14 - (i === 2 ? 8 : 0),
          y - 14 + i * 8,
          2.4,
          "#cecbce",
        );
      text(c, "TXT", x, y + 22, 16, "#928e92", "center", 700);
      if (sel) box(c, x - 64, y + 49, 128, 30, 6, blue);
      text(c, f.name, x, y + 65, 20, sel ? white : ink, "center", 540);
    }
    menu(c) {
      let m = this.menus,
        h = this.hover(),
        { x, y } = m;
      const panel = (x, y, labels, start, w) => {
        shadow(c, () =>
          box(c, x, y, w, labels.length * 44 + 4, 13, "#faf9f9", "#d1ced1"),
        );
        labels.forEach((s, i) => {
          let yy = y + i * 44 + 3,
            sel = h === i + start || (!start && i === 1 && m.sub && h >= 5);
          if (sel) box(c, x + 5, yy, w - 10, 40, 8, blue);
          text(c, s, x + 18, yy + 20, 21, sel ? white : ink, "left");
          if (i === 1 && !start)
            text(c, "›", x + w - 21, yy + 17, 33, sel ? white : ink);
          if (!start && i === 3)
            line(c, x + 14, yy + 41, x + w - 14, yy + 41, 1, "#d9d8dd");
        });
      };
      panel(x, y, rows, 0, 249);
      if (m.sub) panel(x - 222, y + 44, ["待办清单", "纯文本预览"], 5, 225);
    }
    window(c) {
      let w = this.win,
        { x, y, f } = w,
        h = w.info ? 242 : 306;
      shadow(c, () => box(c, x, y, 464, h, 16, white, "#d6d4d6"));
      box(c, x, y, 464, 47, [16, 16, 0, 0], "#eeeeef");
      ["#ff6058", "#ffbf34", "#2bc941"].forEach((a, i) =>
        dot(c, x + 24 + 24 * i, y + 23, 7.6, a),
      );
      text(
        c,
        f.name + (w.info ? " · 简介" : ""),
        x + 232,
        y + 25,
        19,
        ink,
        "center",
        620,
      );
      if (w.info) {
        let props = [
          ["种类", "纯文本文稿"],
          [
            "大小",
            new TextEncoder().encode(agenda.join("\n")).length + " 字节",
          ],
          ["位置", "Muse  /  桌面"],
          ["进度", f.done.filter(Boolean).length + " / 3 项已完成"],
        ];
        props.forEach(([a, b], i) => {
          text(c, a, x + 98, y + 83 + 39 * i, 21, gray, "right");
          text(c, b, x + 122, y + 83 + 39 * i, 21, ink, "left");
        });
      } else {
        text(c, "今日安排", x + 36, y + 91, 31, ink, "left", 680);
        if (!w.plain)
          text(
            c,
            f.done.filter(Boolean).length + " / 3",
            x + 420,
            y + 91,
            21,
            accent,
            "right",
            650,
          );
        agenda.forEach((a, i) => {
          let yy = y + 147 + i * 51,
            k = f.done[i];
          if (!w.plain) {
            dot(c, x + 49, yy, 12, k ? accent : "#c4c0c3");
            if (k) text(c, "✓", x + 49, yy, 18, white);
            else dot(c, x + 49, yy, 10, white);
          }
          text(c, a, x + (w.plain ? 36 : 78), yy, 23, k ? gray : ink, "left");
          if (k)
            line(c, x + 75, yy, x + 80 + c.measureText(a).width, yy, 1.5, gray);
        });
      }
    }
    cup(c) {
      const { x, y } = this.coffee;
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.ellipse(4, 38, 53, 10, 0, 0, 7);
      c.fillStyle = "#40203119";
      c.fill();
      shadow(c, () => box(c, 18, -25, 35, 43, 14, "#fefefe"), 0.4);
      box(c, 26, -16, 17, 24, 6, "#e1dedf");
      const g = c.createLinearGradient(-40, 0, 40, 0);
      g.addColorStop(0, "#deb3bb");
      g.addColorStop(0.55, "#ffdce1");
      g.addColorStop(1, "#cc8897");
      box(c, -38, -33, 76, 68, [2, 2, 24, 24], g);
      for (let [r, b, col] of [
        [38, 15, "#fff8f6"],
        [32, 11, "#7e4327"],
        [27, 9, "#c98a59"],
      ]) {
        c.beginPath();
        c.ellipse(0, -32, r, b, 0, 0, 7);
        c.fillStyle = col;
        c.fill();
      }
      text(c, "♥", 0, -30, 18, "#ffe6ca");
      text(c, "M", 0, 5, 29, accent, "center", "italic bold", "Georgia");
      c.restore();
    }
    bar(c) {
      let hot =
        this.volumeUntil > this.t
          ? "volume"
          : this.changeUntil > this.t
            ? "swap"
            : this.hot;
      for (let i = 0; i < 12; i++) {
        const [x, y] = thumb(i),
          k = actions[i],
          on = hot === k,
          over = inside(this.pointer, x - 82, y - 73, 164, 146);
        if (over) box(c, x - 70, y - 75, 140, 144, 22, "#ffffffb5");
        if (on) {
          c.beginPath();
          c.ellipse(x, y + 23, 55, 12, 0, 0, Math.PI * 2);
          c.fillStyle = pink;
          c.fill();
        }
        let pose =
          {
            stand: "step1",
            run: "run2",
            dance: "dance1",
            volume: "phone",
            swap: "stand",
          }[k] || k;
        this.sprite(
          c,
          pose,
          x,
          y + 25,
          91,
          k === "swap" ? !this.sport : this.sport,
        );
        if (k === "volume") {
          text(c, "♪", x + 25, y - 54, 26, accent);
        }
        text(
          c,
          k === "swap" && this.sport ? "职业装" : captions[i],
          x,
          y + 52,
          21,
          on ? accent : ink,
          "center",
          on ? 700 : 480,
        );
      }
    }
    atlas(c) {
      cells.forEach((pose, i) => {
        let x = 160 + 176 * (i % 6),
          y = 157 + 230 * Math.floor(i / 6);
        let on = inside(this.pointer, x - 88, y, 176, 230);
        if (on) box(c, x - 79, y, 158, 217, 19, white);
        this.sprite(c, pose, x, y + 171, 156);
        text(
          c,
          (i < 8
            ? "行走"
            : i < 12
              ? "跑步"
              : i < 16
                ? "跳舞"
                : captions[actions.indexOf(pose)]) +
            (i < 16 ? "  " + (i < 8 ? i + 1 : (i % 4) + 1) : ""),
          x,
          y + 199,
          19,
          gray,
        );
      });
    }
    inspect(c) {
      let n = this.frames(),
        i = Math.floor(this.frameTime) % n,
        k = this.seq + (n === 1 ? "" : i);
      this.sprite(c, k, 601, 707, 522);
      let opts = (x, y, w, labels, on) =>
        labels.forEach((s, i) => {
          let u = x + w * i,
            sel = on === i;
          box(c, u + 4, y, w - 8, 63, 32, sel ? accent : white);
          text(c, s, u + w / 2, y + 32, 23, sel ? white : ink);
        });
      opts(
        150,
        760,
        180,
        ["行走", "跑步", "跳舞", "坐下", "指向"],
        ["step", "run", "dance", "sit", "tap"].indexOf(this.seq),
      );
      opts(
        180,
        875,
        168,
        [
          "上一帧",
          this.playing ? "暂停" : "播放",
          "下一帧",
          this.speed + " ×",
          this.sport ? "职业装" : "瑜伽裤",
        ],
        -1,
      );
      for (let j = 0; j < n; j++) {
        let d = 840 / n;
        box(c, 184 + d * j, 995, d - 8, 12, 6, i === j ? accent : "#d6d2d4");
      }
      text(
        c,
        "FRAME   " + (i + 1) + "  /  " + n,
        600,
        1056,
        21,
        gray,
        "center",
        600,
      );
    }
    hud(c) {
      let { x, y } = this.pointer;
      if (this.volumeUntil > this.t) {
        shadow(c, () => box(c, 75, 306, 76, 403, 38, white));
        let h = (320 * this.level) / 100;
        box(c, 89, 338, 48, 320, 24, paper);
        if (h > 0) box(c, 89, 658 - h, 48, h, Math.min(24, h / 2), accent);
        text(c, this.level + "%", 113, 681, 19, ink, "center", 660);
      }
      if (this.phraseUntil > this.t && !this.page) {
        let a = this.hero,
          w = 50 + this.phrase.length * 26,
          X = cap(a.x, 64 + w / 2, 1136 - w / 2),
          Y =
            a.y -
            this.size * (a.pose === "sit" || a.pose === "squat" ? 0.76 : 1) -
            46;
        if (Y < 90) Y = a.y + 53;
        if (this.win || this.menus) {
          X = 600;
          Y = 253;
          if (Math.abs(a.x - X) < w / 2 + 25 && a.y - this.size < Y + 35)
            X = 730;
        }
        shadow(
          c,
          () => box(c, X - w / 2, Y - 29, w, 57, 28, white, "#e4dfe1"),
          0.65,
        );
        text(c, this.phrase, X, Y, 26, accent, "center", 650);
      }
      if (this.hudUntil > this.t || this.press >= 0) {
        let X = x > 1020 ? x - 159 : x + 136,
          Y = y > 998 ? y - 73 : y + 104;
        if (this.win || this.menus) {
          X = x;
          Y = y - 71;
          if (this.win) {
            X = this.win.x + 490;
            Y = this.win.y + 103;
          }
          if (this.menus) Y = this.menus.y + 281;
        }
        if (this.page === 2 && y > 720) {
          Y = 670;
          X = x > 600 ? 903 : 299;
        }
        box(c, X - 25, Y - 32, 50, 64, 25, "#332f37af");
        box(c, X - 12, Y - 20, 24, 39, 12, null, white);
        line(c, X, Y - 17, X, Y - 6, 2, white);
        line(c, X - 11, Y - 4, X + 11, Y - 4, 1.4, white);
        if (this.press >= 0)
          dot(c, X + [-6, 0, 6][this.press], Y - 11, 4.4, "#94ffbc");
      }
      if (this.t - this.pulse < 0.45) {
        let t = (this.t - this.pulse) / 0.45;
        c.save();
        c.globalAlpha = 1 - t;
        c.beginPath();
        c.arc(this.pulseAt.x, this.pulseAt.y, 8 + 31 * t, 0, 7);
        c.lineWidth = 3;
        c.strokeStyle = accent;
        c.stroke();
        c.restore();
      }
      dot(c, x, y, 7, white);
      dot(c, x, y, 5, accent);
    }
    render(c) {
      box(c, 0, 0, 1200, 1200, 0, "#d9d8d8");
      box(c, 34, 34, 1132, 1132, 36, paper);
      c.save();
      c.beginPath();
      c.roundRect(34, 34, 1132, 1132, 36);
      c.clip();
      logo(c, 72, 84);
      box(c, 709, 55, 426, 59, 30, "#e5e3e4");
      ["工作台", "动作图鉴", "逐帧预览"].forEach((s, i) => {
        let x = 709 + i * 142;
        if (this.page === i)
          shadow(c, () => box(c, x + 4, 59, 134, 51, 26, white), 0.25);
        text(
          c,
          s,
          x + 71,
          86,
          21,
          this.page === i ? ink : gray,
          "center",
          this.page === i ? 650 : 500,
        );
      });
      if (this.page === 0) {
        for (let f of this.fileList)
          if (f !== this.drag?.obj) this.drawFile(c, f);
        this.cup(c);
        if (this.win) this.window(c);
        if (this.drag?.kind === "file") this.drawFile(c, this.drag.obj);
        this.bar(c);
        if (this.menus) this.menu(c);
      } else if (this.page === 1) this.atlas(c);
      else this.inspect(c);
      if (this.menus && this.hover() >= 0 && this.hero.pose === "tap") {
        let a = this.hero,
          s = this.size;
        let tip = a.x - a.facing * (this.sport ? 0.374 : 0.322) * s;
        c.save();
        c.setLineDash([4, 5]);
        line(
          c,
          tip,
          a.y - (this.sport ? 0.827 : 0.845) * s,
          this.pointer.x,
          this.pointer.y,
          1.7,
          "#742044a0",
        );
        c.restore();
      }
      this.hero.draw(c, this.size, false);
      this.hud(c);
      c.restore();
    }
  }
  root.MuseDesk = { Desk, phrases, logo, text, box, ink, paper, accent, cap };
})(globalThis);


