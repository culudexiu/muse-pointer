// The interactive page and the guided tour use the same renderer and movement controller.
(function () {
  const { Muse, load } = MusePointer;
  const W = 1600,
    H = 900;
  const lines = [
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
    ],
    cues = [
      [0, "heart", "老板好", 3],
      [2.25, "tap", "左键 · 指向落点", 2],
      [4.4, "sit", "停下 · 坐一会儿", 7],
      [7.1, "squat", "半蹲 · 看这里", 1],
      [9, "dance", "跳舞 · 跟着节拍", 8],
      [12.1, "stand", "换装 · 瑜伽裤", 5],
      [14.1, "run", "跑步 · 来回慢跑", 6],
      [17.6, "squat", "半蹲 · 稳住重心", -1],
      [19.4, "dance", "跳舞 · 换个姿势", -1],
      [22.8, "sit", "放松 · 休息一下", 11],
      [25.2, "peace", "比耶 · 下次见", -1],
    ],
    total = 27;
  const expr = {
    stand: "移动鼠标试试",
    tap: "左键 · 指向落点",
    phone: "右键 · 接电话",
    read: "滚轮 · 翻看平板",
    peace: "中键 · 比个耶",
    heart: "双击 · 比心",
    sit: "坐下休息",
    squat: "半蹲",
    dance: "跳舞",
    run: "跑步",
    move: "移动 · 跟着走",
  };
  function studio(c) {
    let g = c.createLinearGradient(300, 60, 1200, 850);
    g.addColorStop(0, "#f8f4ee");
    g.addColorStop(0.64, "#efe4dc");
    g.addColorStop(1, "#dfcfc7");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.save();
    c.transform(1, 0, -0.52, 1, 0, 0);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "rgba(255,253,246," + (0.54 - i * 0.05) + ")";
      c.fillRect(827 + i * 310, -2, 278, 682);
    }
    c.restore();
    let floor = c.createLinearGradient(0, 682, 0, 900);
    floor.addColorStop(0, "#ded0c7");
    floor.addColorStop(1, "#f6eee6");
    c.fillStyle = floor;
    c.fillRect(0, 680, W, 220);
    c.save();
    c.transform(1, 0, -1.42, 1, 0, 0);
    c.fillStyle = "#fff9ef88";
    for (let i = 0; i < 4; i++) c.fillRect(1440 + i * 310, 680, 278, 222);
    c.restore();
  }
  function text(c, v, x, y, font, col, align = "left") {
    c.font = font;
    c.fillStyle = col;
    c.textAlign = align;
    c.fillText(v, x, y);
  }
  function drawArrow(c, x, y) {
    c.save();
    c.translate(x, y);
    c.scale(1.35, 1.35);
    path(c, "M0 0L2 28L9 21L15 34L21 31L15 19L26 18Z", "#2e2226", "white", 1.8);
    c.restore();
  }
  class Studio {
    constructor(canvas, images) {
      this.canvas = canvas;
      this.c = canvas.getContext("2d");
      this.images = images;
      this.size = 618;
      this.bg = document.createElement("canvas");
      this.bg.width = W;
      this.bg.height = H;
      studio(this.bg.getContext("2d"));
      this.reset();
    }
    reset() {
      this.actor = new Muse(this.images, 1100, 780);
      this.actor.facing = 1;
      this.t = 0;
      this.point = null;
      this.i = -1;
      this.info = "移动鼠标试试";
      this.cat = false;
      this.tip = "";
      this.tour = false;
    }
    input(x, y, kind) {
      this.point = { x, y };
      this.actor.move(x, y);
      if (kind) this.actor.action(kind, 1.85);
    }

    perform(key) {
      this.point = null;
      const a = this.actor;
      if (["stand", "sit", "squat", "dance", "run"].includes(key)) {
        a.command(key);
        return;
      }
      if (key === "tap") {
        const m = a.sport ? 0.374 : 0.322;
        this.input(
          a.x + (a.x > 800 ? -1 : 1) * this.size * m,
          a.y - this.size * (a.sport ? 0.827 : 0.845),
          "tap",
        );
        return;
      }
      a.target = null;
      a.action(key, 2.3);
    }
    tourAt(t, dt) {
      this.t = t;
      this.tour = true;
      let n = cues.findLastIndex((a) => a[0] <= t),
        [start, key, info, v] = cues[n];
      if (n !== this.i) {
        this.i = n;
        this.info = info;
        this.actor.sport = n >= 5;
        this.perform(key);
        if (v >= 0 && this.onVoice) this.onVoice(v);
      }
      this.caption = v >= 0 && t - start < 1.88 ? lines[v] : "";
      this.actor.step(dt, W, H, this.size);
      this.draw();
    }
    tick(dt) {
      this.t += dt;
      let a = this.actor;
      a.step(dt, W, H, this.size);
      this.info = a.resting
        ? a.pose === "sit"
          ? "停下 · 坐一会儿"
          : "去找个座位"
        : a.pose.startsWith("step")
          ? expr.move
          : expr[a.manual || a.pose] || expr.stand;
      this.draw();
    }
    draw() {
      const c = this.c,
        a = this.actor,
        t = this.t;
      c.drawImage(this.bg, 0, 0);
      const left = a.x > 765;
      const color = "#532c38",
        brand = "#982e4d";
      let x = left ? 77 : 1525,
        align = left ? "left" : "right";
      text(c, "MUSE", x, 196, "italic 155px Georgia, serif", color, align);
      text(
        c,
        a.sport ? "S T U D I O    /    0 2" : "O F F I C E    /    0 1",
        x,
        246,
        "500 27px Helvetica, sans-serif",
        brand,
        align,
      );
      c.fillStyle = brand;
      c.fillRect(left ? x : x - 80, 326, 80, 3);
      text(
        c,
        this.info,
        x,
        421,
        '600 52px "PingFang SC", sans-serif',
        color,
        align,
      );

      const sub = this.tour
        ? "自动演示   /   " + (a.sport ? "瑜伽裤" : "职业装")
        : a.resting || a.manual
          ? "动动鼠标，继续跟随"
          : "左键指向，右键接听，双击比心";
      text(
        c,
        sub,
        x,
        488,
        '400 30px "PingFang SC", sans-serif',
        "#73545a",
        align,
      );
      if (this.caption) {
        let q = "“" + this.caption + "”";
        text(c, q, x, 610, '600 41px "PingFang SC", sans-serif', brand, align);
      }
      if (a.manual === "dance") {
        for (let i = 0; i < 4; i++) {
          let p = (t * 0.8 + i * 0.23) % 1;
          c.save();
          c.globalAlpha = sin(p * PI);
          text(
            c,
            i % 2 ? "♪" : "♫",
            a.x + (i % 2 ? 1 : -1) * this.size * (0.22 + 0.11 * p),
            a.y - this.size * (0.43 + 0.44 * p),
            "italic 48px Georgia",
            brand,
            "center",
          );
          c.restore();
        }
      }
      a.draw(c, this.size);
      if (this.point) drawArrow(c, this.point.x, this.point.y);
      text(
        c,
        "AI 生成角色   /   仅页面内生效",
        67,
        856,
        '500 23px "PingFang SC", sans-serif',
        "#624e4d",
      );
      text(
        c,
        "白极熊Ai",
        1531,
        856,
        '600 30px "PingFang SC", sans-serif',
        color,
        "right",
      );
      if (this.tour) {
        c.fillStyle = "#a23856";
        c.fillRect(0, H - 6, (W * this.t) / total, 6);
      }
    }
  }
  window.MuseStudio = { Studio, total, cues };

  const $ = (id) => document.getElementById(id);
  if (!$("muse")) return;
  const canvas = $("muse"),
    size = $("height"),
    vol = $("volume"),
    speak = $("testVoice");
  const tracks = lines.map(
    (_, i) => new Audio("assets/voice/" + String(i).padStart(2, "0") + ".mp3"),
  );
  let st,
    auto = false,
    paused = false,
    previous = 0,
    elapsed = 0,
    voice = null,
    timeout,
    selectIndex = 0,
    prior = -5,
    allow = false,
    remember = 64;
  let prefs = { sport: false, size: 618, level: 64, after: 5 };
  try {
    Object.assign(prefs, JSON.parse(localStorage.getItem("muse-v2") || "{}"));
  } catch {}
  size.value = prefs.size;
  vol.value = prefs.level;
  $("time").value = prefs.after;
  function save() {
    try {
      localStorage.setItem("muse-v2", JSON.stringify(prefs));
    } catch {}
  }
  function shut() {
    if (voice) voice.pause();
    clearTimeout(timeout);
    if (st) st.caption = "";
    $("live").textContent = "";
  }
  function reply(i, forced = false) {
    if (!st || paused || !allow || !+vol.value) return;
    let now = performance.now() / 1000;
    if (!forced && now - prior < 1.55) return;
    prior = now;
    shut();
    voice = tracks[i];
    voice.volume = +vol.value / 100;
    voice.currentTime = 0;
    st.caption = lines[i];
    $("live").textContent = lines[i];
    timeout = setTimeout(() => {
      st.caption = "";
      $("live").textContent = "";
    }, 1900);
    voice.play().catch((err) => {
      if (err.name !== "AbortError")
        $("live").textContent = "点「试音」启用声音";
    });
  }
  function volume() {
    $("level").textContent = vol.value + "%";
    prefs.level = +vol.value;
    if (+vol.value) remember = +vol.value;
    $("mute").textContent = +vol.value ? "静音" : "恢复声音";
    if (!+vol.value) shut();
    else if (voice) voice.volume = +vol.value / 100;
    save();
  }
  function sample() {
    if (paused) stop();
    allow = true;
    if (!+vol.value) {
      vol.value = remember;
      volume();
    }
    const order = [3, 0, 1, 2, 4, 5, 10, 6, 7, 8, 9, 11];
    reply(order[selectIndex++ % order.length], true);
  }
  vol.oninput = volume;
  vol.onchange = () => {
    allow = true;
    volume();
    if (+vol.value) sample();
  };
  $("mute").onclick = () => {
    vol.value = +vol.value ? 0 : remember;
    volume();
  };
  speak.onclick = sample;
  function update() {
    $("stop").textContent = paused ? "继续" : "暂停";
    $("tour").textContent = auto ? "退出演示" : "自动演示";
    canvas.classList.toggle("silent", paused || auto);
    size.disabled = auto;
    document
      .querySelectorAll("[data-fit]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          st.actor.sport === (b.dataset.fit === "sport"),
        ),
      );
    document
      .querySelectorAll("[data-pose]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", st.actor.manual === b.dataset.pose),
      );
  }
  function tour(v) {
    shut();
    auto = v;
    paused = false;
    elapsed = 0;
    st.reset();
    st.size = v ? 618 : +size.value;
    st.actor.restAfter = +prefs.after;
    st.actor.sport = v ? false : prefs.sport;
    st.onVoice = (i) => reply(i, true);
    allow = true;
    update();
  }
  function stop() {
    paused = !paused;
    if (paused) shut();
    update();
  }
  function ready() {
    if (auto) tour(false);
    if (paused) stop();
    allow = true;
  }
  function outfit(v) {
    ready();
    prefs.sport = v;
    st.actor.sport = v;
    save();
    update();
  }
  function perform(key) {
    ready();
    st.perform(key);
    update();
    const i = {
      sit: 7,
      run: 6,
      dance: 8,
      squat: 1,
      read: 9,
      heart: 0,
      phone: 3,
      stand: 5,
      peace: 4,
      tap: 2,
    }[key];
    if (i !== undefined) reply(i, true);
  }
  function act(e, key) {
    if (auto || paused) return;
    if (e.type === "pointerdown") allow = true;
    let r = canvas.getBoundingClientRect(),
      a = st.actor;
    if (a.manual || a.resting) {
      a.target = null;
      a.manual = "";
      a.resting = false;
      a.hold = 0;
      a.idle = 0;
      update();
    }
    st.input(
      ((e.clientX - r.left) * W) / r.width,
      ((e.clientY - r.top) * H) / r.height,
      key,
    );
    if (key && allow)
      reply({ tap: 2, read: 9, heart: 0, phone: 3, peace: 4 }[key]);
  }
  load()
    .then((images) => {
      st = new Studio(canvas, images);
      st.actor.sport = prefs.sport;
      st.size = +size.value;
      st.actor.restAfter = +prefs.after;
      volume();
      update();
      $("loading").hidden = true;
      canvas.onpointermove = (e) => act(e);
      canvas.onpointerdown = (e) => {
        if (e.button === 1) e.preventDefault();
        act(e, e.button === 2 ? "phone" : e.button === 1 ? "peace" : "tap");
      };
      canvas.oncontextmenu = (e) => {
        if (!paused && !auto) e.preventDefault();
      };
      canvas.ondblclick = (e) => act(e, "heart");
      canvas.onwheel = (e) => {
        if (!e.ctrlKey && !e.metaKey) act(e, "read");
      };
      $("tour").onclick = () => tour(!auto);
      $("stop").onclick = stop;
      size.oninput = () => {
        st.size = prefs.size = +size.value;
        save();
      };
      $("time").onchange = (e) => {
        ready();
        st.actor.restAfter = prefs.after = +e.target.value;
        st.actor.resting = false;
        st.actor.idle = 0;
        save();
      };
      document
        .querySelectorAll("[data-fit]")
        .forEach((b) => (b.onclick = () => outfit(b.dataset.fit === "sport")));
      document
        .querySelectorAll("[data-pose]")
        .forEach((b) => (b.onclick = () => perform(b.dataset.pose)));
      document.onkeydown = (e) => {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        if (e.key === "Escape") {
          auto ? tour(false) : stop();
          return;
        }
        if (e.target.matches("select,input") && e.key.length !== 1) return;
        let k = e.key.toLowerCase(),
          cmd = {
            s: "sit",
            c: "squat",
            r: "run",
            d: "dance",
            w: "stand",
            h: "heart",
          }[k];
        if (cmd) perform(cmd);
        if (k === "y") outfit(!st.actor.sport);
        if (k === "v") sample();
        if (k === "-" || k === "=" || k === "+") {
          vol.value = +vol.value + (k === "-" ? -10 : 10);
          volume();
          if (+vol.value) sample();
        }
      };
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) shut();
      });
      function frame(ms) {
        let dt = clamp((ms - previous) * 0.001, 0, 0.06);
        previous = ms;
        if (!paused) {
          if (auto) {
            let i = st.i;
            elapsed += dt;
            if (elapsed >= total) tour(false);
            else {
              st.tourAt(elapsed, dt);
              if (i !== st.i) update();
            }
          } else st.tick(dt);
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    })
    .catch(() => {
      $("loading").textContent = "载入失败，请保留全部 assets 素材。";
    });
})();
