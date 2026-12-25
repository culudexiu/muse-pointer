const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
require("../muse.js");
const { Muse } = global.MusePointer;
function advance(m, t) {
  for (let n = 0; n < Math.round(t * 60); n++) m.step(1 / 60, 1600, 900, 520);
}
test("left and right travel include alternating foot poses", () => {
  const m = new Muse({}, 1400, 750);
  for (const [x, face] of [
    [150, 1],
    [1450, -1],
  ]) {
    m.move(x, 220);
    const steps = new Set();
    for (let i = 0; i < 140; i++) {
      m.step(1 / 60, 1600, 900, 520);
      if (m.pose.startsWith("step")) {
        steps.add(m.pose);
        assert.equal(m.facing, face);
      }
    }
    assert.equal(steps.size, 8);
    assert.equal(m.pose, "stand");
  }
});
test("the fingertip reaches a click on either side", () => {
  for (let [start, x] of [
    [1410, 625],
    [180, 1025],
  ]) {
    let m = new Muse({}, start, 680);
    m.move(x, 285);
    m.action("tap");
    advance(m, 1.14);
    assert.equal(m.pose, "tap");
    assert.ok(Math.abs(m.x - m.facing * 0.322 * 520 - x) < 1.5);
    assert.ok(Math.abs(m.y - 0.845 * 520 - 285) < 1.5);
  }
});
test("actions expire and long idle leads to a seat until the pointer moves", () => {
  let m = new Muse({}, 830, 680);
  m.move(665, 240);
  for (let k of ["heart", "read", "phone", "peace"]) {
    m.action(k);
    advance(m, 0.28);
    assert.equal(m.pose, k);
  }
  advance(m, 2);
  assert.equal(m.pose, "stand");
  advance(m, 4);
  assert.equal(m.pose, "sit");
  assert.ok(m.resting);
  m.move(100, 120);
  advance(m, 0.2);
  assert.ok(!m.resting && m.pose.startsWith("step"));
});
test("the seven sheets, cat effects and all twelve replies ship", () => {
  for (let name of [
    ...Array.from(
      { length: 12 },
      (_, i) => "voice/" + String(i).padStart(2, "0") + ".mp3",
    ),
    "idle.png",
    "dance.png",
    "run.png",
    "yoga.png",
    "pose.png",
    "walk.png",
    "office.png",
    "mew.mp3",
    "purr.mp3",
  ])
    assert.ok(
      fs.statSync(path.join(__dirname, "..", "assets", name)).size > 4000,
    );
});
test("click outside natural reach keeps shoes on the canvas", () => {
  const m = new Muse({}, 850, 700);
  m.move(1599, 899);
  m.action("tap");
  advance(m, 1.1);
  assert.ok(m.y < 900 && m.y > 520);
  assert.ok(m.x < 1600 && m.x > 0);
});

test("rest delay, nearest seat and both outfits", () => {
  for (let sport of [true, false])
    for (let x of [180, 1300]) {
      const m = new Muse({}, x, 700);
      m.sport = sport;
      m.restAfter = 3;
      advance(m, 2.95);
      assert.equal(m.pose, "stand");
      advance(m, 1.3);
      assert.equal(m.pose, "sit");
      assert.ok(Math.abs(m.x - (x < 800 ? 456 : 1144)) < 3);
      m.move(900, 200);
      m.restAfter = Infinity;
      advance(m, 35);
      assert.equal(m.pose, "stand");
    }
});
test("manual sit, squat, run, dance, stand and resume", () => {
  let m = new Muse({}, 1050, 710);
  for (let mode of ["sit", "squat", "run", "dance", "stand"]) {
    m.command(mode);
    const poses = new Set(),
      directions = new Set();
    for (let i = 0; i < 420; i++) {
      advance(m, 1 / 60);
      assert.ok(m.x > 0 && m.x < 1600);
      poses.add(m.pose);
      directions.add(m.facing);
    }
    if (mode === "dance" || mode === "run") {
      assert.equal(poses.size, 4);
      assert.equal(directions.size, 2);
    } else assert.equal(m.pose, mode);
    m.move(100, 300);
    assert.equal(m.manual, "");
  }
});
test("yoga pointing uses its own fingertip offset", () => {
  let m = new Muse({}, 1250, 690);
  m.sport = true;
  m.move(720, 285);
  m.action("tap");
  advance(m, 1.14);
  assert.equal(m.pose, "tap");
  assert.ok(Math.abs(m.x - m.facing * 0.374 * 520 - 720) < 1.5);
  assert.ok(Math.abs(m.y - 0.827 * 520 - 285) < 1.5);
});
