// DOM adapter. No global pointer tracking and no access to the OS or local files.
(async () => {
  const $ = (id) => document.getElementById(id),
    cv = $("desk"),
    c = cv.getContext("2d"),
    { Desk, cap } = MuseDesk,
    { Film, fps, duration } = MuseFilm;
  let images;
  try {
    images = await MusePointer.load();
  } catch (e) {
    $("msg").textContent = "图片没载入，请把整个文件夹解压后再打开。";
    return;
  }
  $("msg").hidden = true;
  const tracks = Array.from(
    { length: 12 },
    (_, i) => new Audio("assets/voice/" + String(i).padStart(2, "0") + ".mp3"),
  );
  let audio,
    muted = false,
    desk,
    film,
    elapsed = 0,
    prev = 0,
    timer,
    lastTap,
    ready = false;
  function silence() {
    if (audio) audio.pause();
  }
  function say(i, v) {
    if (muted || !ready || document.hidden) return;
    silence();
    audio = tracks[i];
    audio.currentTime = 0;
    audio.volume = v / 100;
    audio.play().catch((e) => {
      if (e.name !== "AbortError") $("silence").textContent = "点击允许声音";
    });
  }
  function toggle(on) {
    clearTimeout(timer);
    silence();
    film = on ? new Film(images, say) : null;
    elapsed = 0;
    cv.classList.toggle("film", on);
    $("play").textContent = on ? "退出演示" : "播放实录路线";
  }
  function reset() {
    toggle(false);
    desk = new Desk(images, say);
    try {
      let prefs = JSON.parse(localStorage.getItem("muse-workspace") || "{}");
      desk.sport = desk.hero.sport = !!prefs.sport;
      desk.level = prefs.level ?? 52;
      muted = !!prefs.muted;
    } catch {}
    $("silence").textContent = muted ? "恢复声音" : "静音";
  }
  function save() {
    try {
      localStorage.setItem(
        "muse-workspace",
        JSON.stringify({ sport: desk.sport, level: desk.level, muted }),
      );
    } catch {}
  }
  reset();
  function pointer(e) {
    const r = cv.getBoundingClientRect();
    return [
      cap((1200 * (e.clientX - r.left)) / r.width, 43, 1157),
      cap((1200 * (e.clientY - r.top)) / r.height, 47, 1153),
    ];
  }
  cv.onpointermove = (e) => {
    if (film) return;
    let [x, y] = pointer(e);
    if (desk.drag && Math.hypot(x - desk.drag.x, y - desk.drag.y) > 7)
      clearTimeout(timer);
    desk.move(x, y);
  };
  cv.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    ready = true;
    e.preventDefault();
    cv.focus({ preventScroll: true });
    if (film) {
      toggle(false);
      return;
    }
    const [x, y] = pointer(e);
    desk.move(x, y);
    cv.setPointerCapture(e.pointerId);
    let now = performance.now(),
      twice =
        lastTap &&
        e.button === 0 &&
        now - lastTap.t < 350 &&
        Math.hypot(x - lastTap.x, y - lastTap.y) < 22;
    desk.down(e.button, twice ? 2 : 1);
    lastTap = e.button === 0 && !twice ? { x, y, t: now } : null;
    if (e.pointerType === "touch" && desk.drag?.kind === "file") {
      timer = setTimeout(() => {
        desk.up();
        desk.down(2);
      }, 540);
    }
    save();
  };
  cv.onpointercancel = cv.onpointerup = () => {
    clearTimeout(timer);
    if (!film) {
      desk.up();
      save();
    }
  };
  cv.oncontextmenu = (e) => e.preventDefault();
  cv.addEventListener(
    "wheel",
    (e) => {
      if (!film && !desk.page && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (desk.t - (desk.wheelAt ?? -3) > 0.6) {
          desk.action("read", desk.t - (desk.wheelAt ?? -3) > 1.6);
          desk.wheelAt = desk.t;
        }
      }
    },
    { passive: false },
  );
  document.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    ready = true;
    if (e.key === "Escape") {
      if (film) toggle(false);
      else if (desk.menus) desk.menus = null;
      else if (desk.win) desk.win = null;
      else desk.page = 0;
      return;
    }
    if (film) return;
    const k = e.key.toLowerCase(),
      act = {
        s: "sit",
        c: "squat",
        r: "run",
        d: "dance",
        w: "stand",
        y: "swap",
        h: "heart",
      }[k];
    if (act) {
      desk.page = 0;
      desk.action(act);
    }
    if (k === "v" || k === "+" || k === "=" || k === "-") {
      desk.page = 0;
      desk.volume(
        k === "v" ? desk.level || 52 : desk.level + (k === "-" ? -12 : 12),
      );
      if (!desk.level) silence();
    }
    if (k === "enter" && desk.active && !desk.page && e.target === cv)
      desk.windowFor(desk.active);
    save();
  };
  $("play").onclick = () => {
    ready = true;
    toggle(!film);
  };
  $("silence").onclick = () => {
    ready = true;
    muted = !muted;
    $("silence").textContent = muted ? "恢复声音" : "静音";
    if (muted) silence();
    else say(3, desk.level || 52);
    save();
  };
  $("reset").onclick = reset;
  $("help").onclick = () => {
    $("hint").hidden = !$("hint").hidden;
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) silence();
    prev = 0;
  });
  function frame(ms) {
    const dt = prev ? Math.min(0.06, (ms - prev) / 1000) : 0;
    prev = ms;
    c.setTransform(cv.width / 1200, 0, 0, cv.height / 1200, 0, 0);
    if (film) {
      elapsed += dt;
      film.draw(c, Math.min(duration * fps - 1, Math.floor(elapsed * fps)));
      if (elapsed >= duration) toggle(false);
    } else {
      desk.step(dt);
      desk.render(c);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
