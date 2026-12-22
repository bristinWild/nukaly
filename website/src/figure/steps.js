/**
 * Steps: untidy paperwork rises out of a well at the foot of a small staircase
 * and hops up it, landing a little squarer on each of four steps, until a tidy
 * pile waits in the tray at the top. The step under the pointer rises and the
 * papers stop, so the pile on it can be seen. The slider is the pace, in hops a
 * second.
 *
 * What gives it away: six treads going up, windows along the side; loose
 * sheets at odd angles at the foot and a squared pile at the top.
 */
import HL from './kernel.js';

const {
  Cam, facing, fit, proj, rings, rrect, prism, solid, put, seg, poly, open, ringAt, run, clamp,
  spring, stepS, tween, tset, tval, tdone, reducedMotion, disposer, mk, pointer, register,
} = HL;

const PITCH = 40, HALF = 20, HOLE = 14.4, FOOT = 24, RISE = 15, SHEET = 2.8, PILE = SHEET * 3, SIDE = 11;
const LAST = 5, COUNT = 9, LIFT = 9, PLOT = 9, HOP = 0.27;
const NAMES = ["busywork", "memory", "model fit", "gateway", "connect", "your call"];

/** How each sheet of a loose pile lies: [x, y, degrees], bottom to top. */
const LOOSE = [
  [[-1.6, 1.2, -9], [1.8, -0.8, 13], [-0.6, -1.4, -19]],
  [[1.4, 1.2, 11], [-1.6, 0.6, -14], [1.2, -1.2, 7]],
  [[0.6, -1.6, -15], [-1.4, 1.2, 8], [1.6, 0.8, 21]],
];

const smooth = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
const wrap = (v, n) => ((v % n) + n) % n;
const tread = (k) => FOOT + k * RISE;
const along = (k) => (LAST - k) * PITCH;

/** A ring turned by `a` radians and moved to (x, y). */
const turn = (ring, a, x, y) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((p) => ({ u: x + p.u * c - p.v * s, v: y + p.u * s + p.v * c, nu: p.nu * c - p.nv * s, nv: p.nu * s + p.nv * c }));
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let speed = value, act = null;

  // Fitted with room for a pile in the air at both ends, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.3), END = LAST * PITCH, E = HALF + PLOT;
  fit(C, [[-E, -E, -4], [E, END + E, -4], [-E, END + E, -4], [E, -E, -4], [0, 0, tread(LAST) + PILE + 16]], 200, 162);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, ...rings(-E, -E, E, END + E, 9, 2.2), -4, 0));

  /** Upright windows along the street side of the block at y, up to height z. */
  const windows = (y, z) => {
    let d = "";
    for (let u = -HALF + 6; u <= HALF - 5; u += 5.6) d += seg(P(HALF, y + u, 5), P(HALF, y + u, z - 5));
    return d;
  };

  /** An open-topped block at y: its body and opening now, its front walls when called. */
  function well(y, z) {
    const at = (i, r) => rrect(-i, y - i, i, y + i, r, 4);
    put(solid(g), prism(P, front, ...rings(-HALF, y - HALF, HALF, y + HALF, 3, 1.4), 0, z));
    const hole = at(HOLE, 2.4), rim = run(hole, front);
    mk("path", { class: "lo", d: poly(ringAt(P, hole, z)) }, g);
    return () => {
      mk("path", { class: "fo", d: poly(ringAt(P, rim, z).concat(ringAt(P, run(at(HALF - 0.5, 3), front), 0.8).reverse())) }, g);
      mk("path", { class: "nf lo", d: open(ringAt(P, rim, z)) + open(ringAt(P, run(at(HALF - 1.4, 2), front), z)) + windows(y, z) }, g);
    };
  }

  // Painted from the top of the stairs, which is farthest away, down to the foot.
  const topFront = well(along(LAST), tread(LAST)), pit = mk("g", {}, g);
  topFront();
  const steps = [4, 3, 2, 1].map((k) => {
    const y = along(k), [ring, inner] = rings(-HALF, y - HALF, HALF, y + HALF, 3, 1.4);
    return { k, y, ring, inner, z: tween(0), el: solid(g), glass: mk("path", { class: "nf lo" }, g), drawn: null };
  });
  const footFront = well(along(0), tread(0)), low = mk("g", {}, g);
  footFront();
  const high = mk("g", {}, g), spare = mk("g", {}, g);

  const [sheet, crease] = rings(-SIDE, -SIDE, SIDE, SIDE, 1.8, 0.9);
  const piles = Array.from({ length: COUNT }, (_, i) => {
    const el = mk("g", {}, spare);
    return { i, el, s: 0, sheets: LOOSE[i % 3].map((at) => ({ at, el: solid(el) })) };
  });

  // How many hops have been made. `go` is the pace while nothing holds it.
  let t = 0;
  const go = spring(speed), hold = spring(t, { eps: 0.001 });

  /** Pile p at place s: 1 is the foot of the stairs, 6 the tray at the top. */
  function drawPile(p, s, lifts) {
    const n = Math.floor(s), f = s - n, k = clamp(n - 1, 0, LAST);
    // The pile nearest the top goes first and the rest follow, each a beat behind.
    const hop = n < 1 || k === LAST ? 0 : smooth((f - 0.24 - (LAST - 1 - k) * 0.11) / HOP);
    const sunk = n < 1 ? 1 - n - smooth((f - 0.86) / 0.14) : k === LAST ? n - LAST - 1 + smooth(f / 0.24) : 0;
    const air = Math.sin(Math.PI * hop), y = along(k + hop), m = clamp(1 - (k + hop) / 4, 0, 1);
    const from = tread(k) + (lifts[k] ?? 0), to = tread(k + 1) + (lifts[k + 1] ?? 0);
    const base = from + (to - from) * (2 - hop) * hop + air * 14 - sunk * PILE;
    // Lower piles are painted first: in a well by depth, on the stairs from the top down.
    const home = n < 1 ? low : s > LAST + 1 ? pit : high;
    if (p.el.parentNode !== home) home === low ? low.prepend(p.el) : home.append(p.el);
    p.s = s;
    p.sheets.forEach(({ at: [dx, dy, a], el }, j) => {
      const r = (a * m * Math.PI) / 180, z = base + j * (SHEET + air * 2.6);
      put(el, prism(P, front, turn(sheet, r, dx * m, y + dy * m), turn(crease, r, dx * m, y + dy * m), z, z + SHEET));
    });
  }

  const B = register(stage, (dt, now) => {
    let moving = false;
    if (act >= 0 && act !== null) {
      moving = stepS(hold, dt);
      t = hold.x;
    } else if (!reducedMotion()) {
      stepS(go, dt);
      t += go.x * Math.min(dt, 0.05);
      moving = true;
    }
    const lifts = {};
    for (const q of steps) {
      const z = (lifts[q.k] = tval(q.z, now)), h = tread(q.k) + z;
      if (!tdone(q.z, now)) moving = true;
      if (q.drawn === h) continue;
      q.drawn = h;
      put(q.el, prism(P, front, q.ring, q.inner, 0, h));
      q.glass.setAttribute("d", windows(q.y, h));
    }
    const at = (p) => wrap(p.i + t, COUNT) - 1, lit = act === null || act < 0 ? LAST + 1 : act + 1;
    for (const p of piles.slice().sort((a, b) => at(b) - at(a))) {
      drawPile(p, at(p), lifts);
      for (const q of p.sheets) q.el.sil.classList.toggle("hi", Math.round(p.s) === lit);
    }
    return moving;
  });
  bag.add(B.unregister);

  // Hit bands: each tread's resting place, nearest across the screen.
  const spots = NAMES.map((_, k) => P(0, along(k), tread(k) + 4));
  function hit([x, y]) {
    let best = 0;
    spots.forEach((p, k) => { if (Math.abs(p[0] - x) < Math.abs(spots[best][0] - x)) best = k; });
    return Math.abs(spots[best][0] - x) > 38 || y < spots[best][1] - 46 || y > spots[best][1] + 120 ? -1 : best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), free = act === null || act < 0;
    act = a;
    // Held, the papers finish the hop they are in, or stay where they lie.
    if (a >= 0 && free) { hold.x = t; hold.v = 0; hold.t = wrap(t, 1) < 0.2 ? Math.floor(t) : Math.ceil(t); }
    if (a < 0) { go.x = 0; go.v = 0; go.t = speed; }
    for (const q of steps) {
      const d = Math.abs(q.k - a), lift = a < 1 || a > 4 ? 0 : d === 0 ? LIFT : d === 1 ? 2 : 0;
      tset(q.z, lift, now, a < 0 ? 0 : d * 45);
    }
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { speed = v; go.t = v; B.wake(); }, destroy: bag.dispose };
}

export default {
  name: "steps",
  means: "Untidy paperwork hops up four steps, lands squarer on each, and waits at the top for you.",
  rules: [1, 2, 4, 5, 8],
  range: [0.18, 0.3, 0.5],
  tour: [[108, 228], [182, 160], [255, 89], [292, 54], null],
  mount,
};
