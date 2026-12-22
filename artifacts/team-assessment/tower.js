/**
 * The website's Stack figure, plus windows that light up as people finish.
 * Stack: a small tower of four floors and a roof, standing on its own plot.
 * The floor under the pointer opens: everything above it lifts, nearest first,
 * and shows what that floor keeps inside. Nothing ever leaves the plot. The
 * slider is how far a floor opens, in world units.
 *
 * What gives it away: rows of upright windows on both street faces, a wider
 * plot under it, a roof with a plant room on top.
 */
import HL from './kernel.js';

const {
  Cam, facing, fit, proj, rings, prism, solid, put, seg, extremes, ringAt,
  tween, tset, tval, tdone, disposer, mk, pointer, register,
} = HL;

const A = 72, F = 19, SLAB = 1.6, N = 4, PLOT = 13, RF = 5;
const REST_AT = 1, REST_OPEN = 23;
const NAMES = ["memory", "model fit", "gateway", "connect"];

/** What each floor keeps, as [x, y, size x, size y, height], far to near. */
const GOODS = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [21 + (k % 3) * 15, 21 + Math.floor(k / 3) * 15, 10, 10, 5]).sort((a, b) => a[0] + a[1] - b[0] - b[1]),
  [[38, 38, 26, 26, 15]],
  [[47, 7, 17, 17, 10], [7, 47, 17, 17, 10], [47, 47, 17, 17, 10]],
  [[54, 8, 10, 10, 9], [8, 54, 10, 10, 9], [54, 31, 10, 10, 9], [31, 54, 10, 10, 9], [54, 54, 10, 10, 9]],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let open = value, lit = 0, closed = true;

  // Fitted with the tower fully opened, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-PLOT, -PLOT, -4], [A + PLOT, A + PLOT, -4], [A + PLOT, -PLOT, -4], [-PLOT, A + PLOT, -4], [0, 0, N * F + RF + 38]], 200, 164);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-PLOT, -PLOT, A + PLOT, A + PLOT, 9, 2.2);
  put(solid(g), prism(P, front, pr, pi, -4, 0));

  const [ring, inner] = rings(0, 0, A, A, 5, 1.8);
  const floors = [];
  for (let i = 0; i <= N; i++) {
    const roof = i === N, body = solid(g);
    const glass = roof ? null : mk("path", { class: "nf lo" }, g);
    const lamps = roof ? null : mk("path", { class: "nf lit" }, g);
    const goods = (roof ? [[14, 14, 22, 22, 8]] : GOODS[i]).map(([x, y, w, d, h]) => {
      const [r, n] = rings(x, y, x + w, y + d, 2, 0.9);
      return { r, n, h, el: solid(g) };
    });
    floors.push({ i, roof, body, glass, lamps, goods, z: tween(0) });
  }

  /** Floor f standing at height z: its walls, its windows, and what sits on it. */
  function draw(f, lift) {
    const z = f.i * F + lift, h = f.roof ? RF : F - SLAB, t = z + h;
    put(f.body, prism(P, front, ring, inner, z, t));
    if (f.glass) {
      let d = "", on = "", k = f.i * 2 * 10;
      const n = Math.round(lit * 80);
      for (let u = 9; u <= A - 9; u += 6) for (const [a, b] of [[P(A, u, z + 4), P(A, u, t - 3.6)], [P(u, A, z + 4), P(u, A, t - 3.6)]]) {
        if (k++ < n) on += seg(a, b); else d += seg(a, b);
      }
      f.glass.setAttribute("d", d);
      f.lamps.setAttribute("d", on);
    }
    for (const o of f.goods) put(o.el, prism(P, front, o.r, o.n, t, t + o.h));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const f of floors) { draw(f, tval(f.z, now)); if (!tdone(f.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // Hit bands: the resting street faces, split by height. They never move.
  const [L, R] = extremes(P, ring), near = P(A, A, 0);
  const half = Math.abs(P(R.u, R.v, 0)[0] - P(L.u, L.v, 0)[0]) / 2, slope = (near[1] - P(A, 0, 0)[1]) / half;
  const rise = near[1] - P(A, A, 1)[1], roofY = ringAt(P, ring, N * F + REST_OPEN).reduce((m, p) => Math.min(m, p[1]), 1e9);
  function hit([x, y]) {
    const dx = Math.abs(x - near[0]);
    if (dx > half + 4 || y < roofY - 16) return -1;
    const z = (near[1] - dx * slope - y) / rise;
    if (z < -3) return -1;
    if (z < (REST_AT + 1) * F) return Math.max(0, Math.floor(z / F));
    return Math.max(REST_AT, Math.min(N - 1, Math.floor((z - REST_OPEN) / F)));
  }

  let act = null;
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), at = a < 0 ? REST_AT : a;
    act = a;
    for (const f of floors) {
      tset(f.z, a < 0 && closed ? 0 : f.i > at ? (a < 0 ? REST_OPEN : open) : 0, now, Math.max(0, Math.abs(f.i - at) - 1) * 45);
      if (!f.roof) for (const o of f.goods) o.el.sil.classList.toggle("hi", f.i === at && !(a < 0 && closed));
    }
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    /** Light a share of the windows, 0 to 1, from the ground up. */
    light: (share) => { lit = share; B.wake(); },
    /** Hold floor i open, or -1 to close the tower. */
    show: (i) => setActive(i, true),
    set: (v) => { open = v; if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

export default {
  name: "stack",
  means: "A tower on its own plot: the floor under the pointer opens and shows what it keeps inside.",
  rules: [1, 2, 5, 8, 9],
  range: [22, 30, 38],
  tour: [[200, 262], [200, 172], [200, 146], null],
  mount,
};
