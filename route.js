// Locked camera. Both live playback and MP4 use the full desktop.
(function (root) {
  const { Desk, text } = root.MuseDesk;
  const duration = 58,
    fps = 30;
  const positions = [
    [0, 983, 380],
    [0.72, 498, 320],
    [1.12, 510, 320],
    [1.93, 1050, 191],
    [2.92, 1050, 191],
    [3.35, 819, 282],
    [3.86, 819, 282],
    [4.24, 601, 282],
    [4.93, 601, 282],
    [5.48, 601, 371],
    [5.94, 419, 477],
    [6.66, 419, 477],
    [7.05, 395, 353],
    [7.58, 395, 353],
    [8.35, 1050, 190],
    [8.91, 1050, 190],
    [9.43, 822, 326],
    [10.22, 822, 326],
    [10.59, 1026, 330],
    [11.08, 1026, 330],
    [12.16, 230, 247],
    [12.8, 230, 247],
    [13.6, 811, 646],
    [13.99, 811, 646],
    [14.82, 454, 522],
    [14.99, 282, 593],
    [15.99, 282, 593],
    [16.65, 652, 355],
    [23.38, 652, 355],
    [24.05, 862, 412],
    [24.98, 862, 412],
    [25.52, 538, 402],
    [26.97, 538, 402],
    [27.72, 780, 421],
    [28.66, 780, 421],
    [29.42, 1066, 84],
    [30.3, 1066, 84],
    [31.07, 233, 788],
    [31.95, 233, 788],
    [32.45, 418, 788],
    [33.4, 418, 788],
    [33.88, 595, 788],
    [35.3, 595, 788],
    [35.85, 768, 901],
    [36.7, 768, 901],
    [37.4, 921, 83],
    [38.12, 921, 83],
    [39.08, 534, 713],
    [39.45, 534, 713],
    [40.04, 782, 86],
    [40.6, 782, 86],
    [41.38, 1068, 1048],
    [42.37, 1068, 1048],
    [43.21, 1064, 186],
    [43.54, 1064, 186],
    [44.2, 700, 301],
    [44.53, 700, 301],
    [44.8, 699, 300],
    [45.26, 458, 478],
    [46.34, 458, 478],
    [46.87, 391, 352],
    [47.22, 391, 352],
    [47.92, 623, 401],
    [52.12, 623, 401],
    [52.42, 690, 376],
    [57.99, 690, 376],
  ];
  const events = [
    [2.12, "down"],
    [2.27, "up"],
    [2.66, "down", 2],
    [2.84, "up"],
    [4.6, "down"],
    [4.75, "up"],
    [6.18, "down"],
    [6.35, "up"],
    [7.23, "down"],
    [7.4, "up"],
    [8.62, "down", 2],
    [8.82, "up"],
    [9.78, "down"],
    [9.95, "up"],
    [10.8, "down"],
    [12.36, "up"],
    [13.84, "down"],
    [15.04, "up"],
    [17.04, "volume", 32],
    [18.46, "volume", 55],
    [19.9, "volume", 79],
    [21.35, "volume", 94],
    [24.15, "down", 1],
    [24.33, "up"],
    [25.65, "action", "read"],
    [27.95, "down", 0, 2],
    [28.12, "up"],
    [29.65, "down"],
    [29.8, "up"],
    [31.22, "down"],
    [31.33, "up"],
    [32.66, "down"],
    [32.8, "up"],
    [34.14, "down"],
    [34.3, "up"],
    [36.02, "down"],
    [36.16, "up"],
    [37.62, "down"],
    [37.78, "up"],
    [40.27, "down"],
    [40.41, "up"],
    [41.62, "down"],
    [41.81, "up"],
    [43.41, "down"],
    [44.42, "up"],
    [44.6, "down", 2],
    [44.73, "up"],
    [45.59, "down"],
    [45.77, "up"],
    [47, "down"],
    [47.13, "up"],
    [48.05, "action", "run"],
    [49.83, "action", "dance"],
    [52.58, "action", "sit"],
  ];
  const deskPositions = [
    ...positions.filter(([t]) => t <= 28.66),
    [29.49, 492, 365],
    [30.66, 492, 365],
    [31.49, 289, 568],
    [31.86, 289, 568],
    [32.63, 484, 442],
    [33.19, 484, 442],
    [34.15, 760, 465],
    [35.79, 760, 465],
    [36.55, 229, 247],
    [37.23, 229, 247],
    [38.04, 430, 307],
    [38.48, 430, 307],
    [39.06, 688, 379],
    [40.32, 688, 379],
    ...positions.filter(([t]) => t >= 41.38),
  ];
  const deskEvents = [
    ...events.filter(([t]) => t < 29),
    [29.56, "down", 2],
    [29.72, "up"],
    [31.7, "down"],
    [32.76, "up"],
    [34.8, "action", "squat"],
    [36.89, "down"],
    [38.2, "up"],
    [39.2, "action", "peace"],
    ...events.filter(([t]) => t >= 41.62),
  ];
  function sample(table, t) {
    const i = table.findIndex((v) => v[0] > t);
    if (i < 1) return table[i === 0 ? 0 : table.length - 1].slice(1);
    const a = table[i - 1],
      b = table[i];
    let u = (t - a[0]) / (b[0] - a[0]);
    u = u * u * (3 - 2 * u);
    return a.slice(1).map((x, j) => x + u * (b[j + 1] - x));
  }
  class Film {
    constructor(images, say, desktopOnly = true) {
      this.track = desktopOnly ? deskPositions : positions;
      this.events = desktopOnly ? deskEvents : events;
      this.d = new Desk(images, say);
      this.d.movie = true;
      this.d.hero.x = 1200;
      this.d.hero.y = 548;
      this.n = 0;
      this.e = 0;
    }
    advance(frame) {
      while (this.n <= frame) {
        const t = this.n / fps,
          d = this.d;
        d.move(...sample(this.track, t));
        while (this.e < this.events.length && this.events[this.e][0] <= t) {
          const [, op, ...args] = this.events[this.e++];
          d[op](...args);
        }
        d.step(1 / fps);
        this.n++;
      }
    }
    draw(c, frame) {
      this.advance(frame);
      this.d.render(c);
      text(c, "白极熊Ai", 1155, 1181, 22, "#53464c", "right", 650);
    }
  }
  root.MuseFilm = { Film, duration, fps, events };
})(globalThis);
