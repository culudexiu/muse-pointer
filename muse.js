// Muse Pointer · MIT · 白极熊Ai
// Each frame is a crop and a horizontal anchor at the pelvis. The body is
// always drawn at its original aspect ratio. The toe line is the y origin.
(function (root) {
  "use strict";
  const base =
    typeof document === "undefined"
      ? ""
      : document.currentScript?.src || document.baseURI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clips = {
    stand: ["pose", 61, 6, 325, 879, 260],
    peace: ["pose", 985, 5, 249, 880, 1116],
    heart: ["pose", 1394, 5, 255, 880, 1512],
    tap: ["office", 99, 4, 432, 880, 399],
    read: ["office", 710, 4, 332, 880, 908],
    phone: ["office", 1287, 4, 286, 880, 1436],
  };
  const feet = [
    [5, 369, 208],
    [373, 300, 520],
    [717, 196, 808],
    [975, 265, 1125],
    [1, 369, 202],
    [376, 294, 516],
    [719, 176, 809],
    [979, 260, 1117],
  ];
  feet.forEach(([x, w, pivot], i) => {
    clips["step" + i] = ["walk", x, i < 4 ? 14 : 641, w, 605, pivot];
  });
  // Extra clip field = visible height relative to the standing model.
  const yoga = {
    stand: ["yoga", 22, 0, 264, 607, 163],
    tap: ["yoga", 288, 0, 324, 607, 520],
    peace: ["yoga", 703, 0, 191, 607, 806],
    heart: ["yoga", 1025, 0, 171, 607, 1105],
    read: ["idle", 1010, 461, 190, 426, 1098],
    phone: ["idle", 1420, 461, 165, 426, 1502],
  };
  [
    [0, 361, 191],
    [362, 275, 496],
    [696, 182, 798],
    [960, 270, 1109],
  ].forEach(([x, w, p], i) => {
    yoga["step" + i] = yoga["step" + (i + 4)] = ["yoga", x, 631, w, 596, p];
  });
  [clips, yoga].forEach((set, j) => {
    set.sit = ["idle", 110, j ? 458 : 1, 335, j ? 429 : 454, 301, 0.76];
    set.squat = ["idle", 607, j ? 462 : 3, 230, j ? 425 : 449, 721, 0.74];
    [
      [4, 346, 187],
      [360, 248, 487],
      [645, 260, 790],
      [947, 307, 1106],
    ].forEach(([x, w, p], i) => {
      set["run" + i] = ["run", x, j ? 638 : 8, w, 612, p];
    });
    [
      [62, 257, 177],
      [354, 269, 480],
      [695, 181, 791],
      [969, 267, 1102],
    ].forEach(([x, w, p], i) => {
      set["dance" + i] = ["dance", x, j ? 627 : 0, w, 626, p, 1.045];
    });
  });
  const files = ["pose", "walk", "office", "idle", "yoga", "dance", "run"];
  function load(url) {
    return Promise.all(
      files.map(async (key) => {
        const img = new Image();
        img.src = new URL(key + ".png", url || new URL("assets/", base)).href;
        await img.decode();
        return [key, img];
      }),
    ).then(Object.fromEntries);
  }
  class Muse {
    constructor(images, x, y) {
      this.images = images;
      this.sport = false;
      this.manual = "";
      this.elapsed = 0;
      this.restAfter = 5;
      this.resting = false;
      this.settle = 0;
      this.chairX = 0;
      this.gesture = "";
      this.x = x;
      this.y = y;
      this.face = 1;
      this.phase = 0;
      this.time = 0;
      this.idle = 0;
      this.pose = "stand";
      this.hold = 0;
      this.lastKey = "";
      this.target = null;
      this.speed = 0;
      this.fx = 0;
    }
    // x,y denote the exact pointer hotspot, in CSS pixels.
    move(x, y) {
      if (
        !this.target ||
        Math.hypot(x - this.target.x, y - this.target.y) > 3
      ) {
        if (this.manual || this.resting) {
          this.manual = "";
          this.resting = false;
          this.hold = 0;
          this.speed = 0;
        }
        this.idle = 0;
        this.target = { x, y };
      }
    }
    command(key) {
      if (!["sit", "squat", "run", "dance", "stand"].includes(key)) return;
      this.manual = key;
      this.elapsed = 0;
      this.idle = 0;
      this.hold = 0;
      this.resting = false;
      this.startX = this.x;
      this.startY = this.y;
      this.speed = 0;
      this.target = null;
      this.settle = 0;
      this.side = this.x > 800 ? -1 : 1;
    }
    action(key, seconds = 1.45) {
      this.manual = "";
      this.resting = false;
      if (!["tap", "read", "phone", "heart", "peace", "stand"].includes(key))
        return;
      this.lastKey = key;
      this.hold = seconds;
      this.idle = 0;
      this.fx = 0;
      this.pin = this.target ? { ...this.target } : null;
      if (key === "tap" && this.pin) this.lock = 0;
    }
    step(dt, w, h, size) {
      dt = clamp(dt, 0, 0.09);
      this.time += dt;
      this.idle += dt;
      this.hold = Math.max(0, this.hold - dt);
      this.fx += dt;
      const reach = this.sport ? 0.374 : 0.322;
      const fingerY = this.sport ? 0.827 : 0.845;
      this.elapsed += dt;
      if (
        !this.manual &&
        !this.resting &&
        this.idle >= this.restAfter &&
        !this.hold
      ) {
        this.resting = true;
        this.chairX = this.x > w * 0.5 ? w * 0.715 : w * 0.285;
        this.settle = 0;
      }
      const mode = this.manual || (this.resting ? "sit" : "");
      if (mode) {
        let floor = h * 0.868;
        let s = this.elapsed;
        const safe = size * 0.35;
        if (mode === "run") {
          const lo = safe,
            span = w - 2 * safe;
          let p =
            (clamp(this.startX, lo, w - lo) -
              lo +
              this.side * s * size * 1.46) %
            (span * 2);
          if (p < 0) p += span * 2;
          this.x = lo + (p < span ? p : 2 * span - p);
          this.y += (floor - this.y) * Math.min(dt * 10, 1);
          this.facing = (p < span ? -1 : 1) * this.side;
          this.pose = "run" + (Math.floor(s * 9) % 4);
          return;
        }
        this.facing = 1;
        if (mode === "sit") {
          const to = this.resting
            ? this.chairX
            : clamp(this.startX, safe, w - safe);
          let vx = to - this.x,
            vy = floor - this.y,
            d = Math.hypot(vx, vy);
          if (d > 2) {
            let r = Math.min(d, Math.max(340, size * 1.08) * dt);
            this.x += (vx * r) / d;
            this.y += (vy * r) / d;
            this.facing = vx < 0 ? 1 : -1;
            this.phase = (this.phase + r / size) % 1;
            this.pose = "step" + Math.floor(this.phase * 8);
            return;
          }
          this.settle += dt;
          this.pose = this.settle < 0.17 ? "squat" : "sit";
          return;
        }
        this.y += (floor - this.y) * Math.min(dt * 10, 1);
        if (mode === "dance") {
          const beat = Math.floor(s * 3.55) % 16;
          this.facing = beat < 8 ? 1 : -1;
          this.pose = "dance" + [0, 1, 2, 1, 0, 3, 0, 3][beat % 8];
          this.x = clamp(
            this.startX + size * 0.062 * Math.sin(s * Math.PI * 1.775),
            safe,
            w - safe,
          );
        } else {
          this.pose = mode;
          this.x = clamp(this.x, safe, w - safe);
        }
        return;
      }
      const point = this.hold > 0 && this.lastKey === "tap" && this.pin;
      const dest = point || this.target;
      if (!dest) {
        this.pose = this.hold ? this.lastKey : "stand";
        return;
      }
      // Mirror the pointing stance about the hips so her extended arm stays inside the stage.
      if (dest.x < size * 0.47) this.face = 1;
      else if (dest.x > w - size * 0.47) this.face = -1;
      else if (point && this.lock === 0) this.face = this.x < dest.x ? -1 : 1;
      else if (!point && Math.abs(dest.x - this.x) > size * 0.48)
        this.face = dest.x < this.x ? 1 : -1;
      if (point) this.lock = 1;
      const dx =
        clamp(dest.x + this.face * size * reach, size * 0.34, w - size * 0.34) -
        this.x;
      const dy =
        clamp(dest.y + size * fingerY, size * 1.015, h - size * 0.038) - this.y;
      const d = Math.hypot(dx, dy),
        start = d > size * 0.035 || this.speed > size * 0.12;
      let speed = Math.min(size * 1.35 + d * 0.52, d * 9);
      this.speed += clamp(speed - this.speed, -dt * size * 13, dt * size * 13);
      let travel = Math.min(d, dt * this.speed);
      if (d < (point ? 2.2 : 1.1)) {
        travel = d;
        this.speed = 0;
      }
      if (d) {
        this.x += (dx * travel) / d;
        this.y += (dy * travel) / d;
      }
      if (start && d > size * 0.023) {
        if (this.hold > 0) this.hold = Math.max(this.hold, 0.76);
        this.phase = (this.phase + travel / (size * 1.04)) % 1;
        this.facing = dx < 0 ? 1 : -1;
        this.pose = "step" + Math.floor(this.phase * 8);
        this.fx = 0;
      } else {
        this.pose = this.hold > 0 ? this.lastKey : "stand";
        this.facing = this.pose === "tap" ? this.face : 1;
      }
    }
    draw(c, size, mark = true) {
      const [key, sx, sy, sw, sh, pivot, ratio = 1] = (
          this.sport ? yoga : clips
        )[this.pose],
        height = size * ratio,
        sc = height / sh;
      const flip = this.facing || 1;
      c.save();
      c.translate(this.x, this.y);
      c.scale(flip, 1);
      c.save();
      c.scale(1, 0.078);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, size * 0.29);
      g.addColorStop(0, "#301d2840");
      g.addColorStop(1, "#372a2900");
      c.fillStyle = g;
      c.fillRect(-size * 0.3, -size * 0.3, size * 0.6, size * 0.6);
      c.restore();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(
        this.images[key],
        sx,
        sy,
        sw,
        sh,
        (sx - pivot) * sc,
        -height,
        sw * sc,
        height,
      );
      c.restore();
      if (this.pose === "tap" && this.pin && mark) {
        let ax = this.x - flip * size * (this.sport ? 0.374 : 0.322),
          ay = this.y - (this.sport ? 0.827 : 0.845) * size;
        const { x, y } = this.pin;
        c.save();
        c.strokeStyle = "#af345a";
        c.lineWidth = 1.5;
        if (Math.hypot(ax - x, ay - y) > size * 0.034) {
          c.setLineDash([3, 5]);
          c.beginPath();
          c.moveTo(ax, ay);
          c.lineTo(x, y);
          c.stroke();
          c.setLineDash([]);
        }
        c.beginPath();
        c.arc(x, y, 6, 0, 2 * Math.PI);
        c.fillStyle = "#af345a";
        c.fill();
        c.globalAlpha = Math.max(0, 1 - this.fx * 1.6);
        c.beginPath();
        c.arc(x, y, 9 + this.fx * size * 0.15, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }
  }
  // A small overlay with pointer-events:none. The browser retains every original input event.
  async function mount({
    host = document.body,
    outfit = "office",
    size = 176,
    assets,
    images,
  } = {}) {
    const img =
      images || (await load(assets && new URL(assets, document.baseURI)));
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText =
      "position:fixed;top:0;left:0;pointer-events:none;z-index:2147483646;";
    host.append(cv);
    const c = cv.getContext("2d"),
      m = new Muse(img, innerWidth * 0.5, innerHeight * 0.76);
    m.sport = outfit === "yoga";
    const ac = new AbortController();
    let raf,
      prev = 0,
      paused = false,
      disposed = false;
    const on = (key, fn) =>
      window.addEventListener(key, fn, { passive: true, signal: ac.signal });
    const move = (e) => m.move(e.clientX, e.clientY);
    on("pointermove", move);
    on("pointerdown", (e) => {
      move(e);
      m.action(e.button === 2 ? "phone" : e.button === 1 ? "peace" : "tap");
    });
    on("dblclick", (e) => {
      move(e);
      m.action("heart");
    });
    on("wheel", (e) => {
      move(e);
      m.action("read");
    });
    function frame(t) {
      if (paused || disposed) return;
      const w = innerWidth,
        h = innerHeight,
        d = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
        cv.width = Math.round(w * d);
        cv.height = Math.round(h * d);
        cv.style.width = w + "px";
        cv.style.height = h + "px";
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      const sz = Math.min(size, w * 0.72, h * 0.76);
      m.step((t - prev) / 1000, w, h, sz);
      m.draw(c, sz);
      prev = t;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      act(key) {
        m.command(key);
      },
      setOutfit(value) {
        m.sport = value === "yoga";
      },
      pause() {
        paused = true;
        cancelAnimationFrame(raf);
        cv.hidden = true;
      },
      resume() {
        if (paused && !disposed) {
          paused = false;
          cv.hidden = false;
          raf = requestAnimationFrame(frame);
        }
      },
      destroy() {
        disposed = true;
        ac.abort();
        cancelAnimationFrame(raf);
        cv.remove();
      },
    };
  }
  root.MusePointer = { Muse, load, mount };
})(globalThis);
