const test = require("node:test"),
  assert = require("node:assert/strict");
require("../muse.js");
require("../desktop.js");
require("../route.js");
const { Desk } = global.MuseDesk;
function click(d, x, y, b = 0) {
  d.move(x, y);
  d.down(b);
  d.up();
}
test("File operations stay in memory and copied checklists are independent", () => {
  const d = new Desk({});
  click(d, 1050, 190, 2);
  d.move(826, 281);
  click(d, 611, 283);
  assert.ok(d.win);
  click(d, 420, 477);
  assert.equal(d.win.f.done[0], true);
  click(d, 394, 354);
  assert.equal(d.win, null);
  click(d, 1050, 190, 2);
  click(d, 820, 326);
  assert.equal(d.fileList.length, 2);
  const f = d.fileList[1];
  f.done[0] = false;
  assert.equal(d.fileList[0].done[0], true);
  d.move(f.x, f.y);
  d.down();
  d.move(320, 230);
  d.up();
  assert.deepEqual([f.x, f.y], [320, 230]);
  click(d, 320, 230, 2);
  click(d, d.menus.x + 18, d.menus.y + 195);
  assert.equal(d.fileList.length, 1);
});
test("changing sound rotates replies, zero stays quiet", () => {
  const seen = [];
  let d = new Desk({}, (i) => seen.push(i));
  for (let x of [40, 55, 75, 90, 0]) d.volume(x);
  assert.deepEqual(seen, [3, 0, 1, 2]);
  assert.equal(d.level, 0);
});
test("preview frame, playback, outfit and speed controls", () => {
  const d = new Desk({});
  click(d, 910, 80);
  click(d, 160, 175);
  assert.equal(d.page, 2);
  assert.equal(d.seq, "step");
  assert.equal(d.playing, false);
  click(d, 597, 910);
  assert.equal(d.frameTime, 1);
  click(d, 752, 910);
  assert.equal(d.speed, 0.5);
  click(d, 942, 910);
  assert.equal(d.sport, true);
});
test("idle sits and movement wakes up", () => {
  const d = new Desk({});
  for (let i = 0; i < 210; i++) d.step(1 / 30);
  assert.equal(d.hero.pose, "sit");
  d.move(760, 330);
  d.step(1 / 30);
  assert.equal(d.hero.manual, "");
});
test("guided tour visits the same desktop, toggles tasks, changes outfit and rests", () => {
  const v = [],
    f = new MuseFilm.Film({}, (id, level, t) => v.push([id, t]), false);
  const d = f.d;
  f.advance(194);
  assert.equal(d.win.f.done[0], true);
  f.advance(398);
  assert.equal(d.fileList.length, 2);
  assert.ok(d.fileList[1].x < 300);
  f.advance(678);
  assert.equal(d.hero.pose, "sit");
  f.advance(960);
  assert.equal(d.page, 2);
  f.advance(1173);
  assert.equal(d.page, 1);
  f.advance(1380);
  assert.ok(d.sport && d.win.info);
  f.advance(1455);
  assert.match(d.hero.pose, /^run/);
  f.advance(1530);
  assert.match(d.hero.pose, /^dance/);
  f.advance(1610);
  assert.equal(d.hero.pose, "sit");
  assert.ok(v.length === 16);
  for (let i = 1; i < v.length; i++)
    assert.ok(v[i][1] - v[i - 1][1] > (v[i - 1][0] > 6 ? 1.82 : 1.25));
});

test("desktop-only take holds the workspace for all 1740 frames", () => {
  const v = [],
    f = new MuseFilm.Film({}, (id, level, t) => v.push([id, t]));
  const seen = new Set();
  for (let n = 0; n < MuseFilm.duration * MuseFilm.fps; n++) {
    f.advance(n);
    assert.equal(f.d.page, 0);
    seen.add(f.d.hero.pose);
  }
  assert.ok(seen.has("squat") && seen.has("phone") && seen.has("dance1"));
  assert.equal(f.d.hero.pose, "sit");
  assert.ok(f.d.sport);
  for (let i = 1; i < v.length; i++)
    assert.ok(v[i][1] - v[i - 1][1] > (v[i - 1][0] > 6 ? 1.82 : 1.25));
});
test("locked viewport on both takes including last frame", () => {
  for (const desktop of [true, false]) {
    const f = new MuseFilm.Film({}, undefined, desktop);
    let renders = 0,
      marks = 0;
    f.d.render = () => {
      renders++;
    };
    const c = {
      fillText(s, x, y) {
        assert.equal(s, "白极熊Ai");
        assert.equal(x, 1155);
        assert.equal(y, 1181);
        marks++;
      },
    };
    for (let i = 0; i < 1740; i++) f.draw(c, i);
    assert.equal(renders, 1740);
    assert.equal(marks, 1740);
  }
});
