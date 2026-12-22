/**
 * Belt: untidy paperwork rises out of one tray, rides a belt under four gates,
 * squares up a little at each, and comes to rest on a tidy pile at the far end.
 * The gate under the pointer lifts and the belt stops, so the pile in it can be
 * seen. The slider is how fast the belt runs, in piles a second.
 *
 * What gives it away: loose sheets at odd angles at one end and a squared pile
 * at the other; posts and a lintel at each gate; slats across the belt.
 */
import HL from './kernel.js';

const {
  Cam, facing, fit, proj, rings, rrect, prism, solid, put, seg, poly, open, ringAt, run, clamp,
  spring, stepS, tween, tset, tval, tdone, reducedMotion, disposer, mk, pointer, register,
} = HL;

const PITCH = 40, H = 25, SHEET = 2.7, PILE = SHEET * 3, SIDE = 10.5;
const BOX = 16.5, HOLE = 13.6, BELT = 13, GATE = 19, POST = 2.6, TALL = 25, LINTEL = 5.5;
const LAST = 5, COUNT = 9, LIFT = 17;
const NAMES = ["busywork", "memory", "model fit", "gateway", "connect", "your call"];

/** How each sheet of a loose pile lies: [x, y, degrees], bottom to top. */
const LOOSE = [
  [[-1.6, 1.2, -9], [1.8, -0.8, 13], [-0.6, -1.4, -19]],
  [[1.4, 1.2, 11], [-1.6, 0.6, -14], [1.2, -1.2, 7]],
  [[0.6, -1.6, -15], [-1.4, 1.2, 8], [1.6, 0.8, 21]],
];

const smooth = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
const wrap = (v, n) => ((v % n) + n) % n;

/** A ring turned by `a` radians and moved to (x, y). */
const turn = (ring, a, x, y) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((p) => ({ u: x + p.u * c - p.v * s, v: y + p.u * s + p.v * c, nu: p.nu * c - p.nv * s, nv: p.nu * s + p.nv * c }));
};

/** How loose a pile still is at place s: it squares up by a quarter at each gate. */
const loose = (s) => [2, 3, 4, 5].reduce((m, g) => m - smooth((s - g + 0.35) / 0.7) / 4, 1);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let speed = value, act = null;

  // Fitted with every gate lifted, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.34), END = LAST * PITCH;
  fit(C, [[-26, -26, -4], [END + 26, 26, -4], [END + 26, -26, -4], [-26, 26, -4], [PITCH, 0, H + TALL + LINTEL + LIFT]], 200, 164);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const block = (parent, x0, y0, x1, y1, r, b, z0, z1) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b);
    const el = solid(parent);
    put(el, prism(P, front, ring, inner, z0, z1));
    return el;
  };

  /** A tray at x: its body and opening now, and its front walls to be hung later. */
  function tray(x) {
    block(g, x - BOX, -BOX, x + BOX, BOX, 4, 1.4, 0, H);
    const hole = rrect(x - HOLE, -HOLE, x + HOLE, HOLE, 2.4, 4);
    mk("path", { class: "lo", d: poly(ringAt(P, hole, H)) }, g);
    const rim = run(hole, front), wall = run(rrect(x - BOX + 0.5, -BOX + 0.5, x + BOX - 0.5, BOX - 0.5, 4, 4), front);
    const edge = run(rrect(x - BOX + 1.4, -BOX + 1.4, x + BOX - 1.4, BOX - 1.4, 2.6, 4), front);
    return () => {
      mk("path", { class: "fo", d: poly(ringAt(P, rim, H).concat(ringAt(P, wall, 0.8).reverse())) }, g);
      mk("path", { class: "nf lo", d: open(ringAt(P, rim, H)) + open(ringAt(P, edge, H)) }, g);
    };
  }

  block(g, -26, -26, END + 26, 26, 9, 2.2, -4, 0);
  const inFront = tray(0), low = mk("g", {}, g);
  inFront();
  const far = mk("g", {}, g);
  block(g, BOX, -BELT, END - BOX, BELT, 1, 0.8, 5, H);
  const slats = mk("path", { class: "nf lo" }, g);
  const outFront = tray(END), pit = mk("g", {}, g);
  outFront();
  const high = mk("g", {}, g), near = mk("g", {}, g);

  // Gates: the far post hangs behind the belt's load, the near post and lintel before it.
  const gates = [1, 2, 3, 4].map((k) => ({
    k, x: k * PITCH, z: tween(0), back: solid(far), post: solid(near), top: solid(near),
  }));
  function drawGate(q, z) {
    const y = GATE, foot = (y0, y1) => rings(q.x - POST, y0, q.x + POST, y1, 1.4, 0.8);
    const [a, ai] = foot(-y - POST, -y + POST), [b, bi] = foot(y - POST, y + POST);
    const [c, ci] = rings(q.x - POST - 1.4, -y - POST - 1.4, q.x + POST + 1.4, y + POST + 1.4, 2.4, 1.2);
    put(q.back, prism(P, front, a, ai, z, z + H + TALL));
    put(q.post, prism(P, front, b, bi, z, z + H + TALL));
    put(q.top, prism(P, front, c, ci, z + H + TALL, z + H + TALL + LINTEL));
  }

  const [sheet, crease] = rings(-SIDE, -SIDE, SIDE, SIDE, 1.8, 0.9);
  const spare = mk("g", {}, g);
  const piles = Array.from({ length: COUNT }, (_, i) => {
    const el = mk("g", {}, spare);
    return { i, el, s: null, sheets: LOOSE[i % 3].map((at) => ({ at, el: solid(el) })) };
  });

  // The belt's place, in piles. `go` is its speed while nothing holds it.
  let t = 0;
  const go = spring(speed), hold = spring(t, { eps: 0.001 });

  /** Pile p at place s: 1 is the top of the first tray, 6 the top of the last. */
  function drawPile(p, s) {
    const x = clamp(s - 1, 0, LAST) * PITCH, m = loose(s);
    const under = s < 1 ? 1 - s : Math.max(0, s - LAST - 1), n = Math.floor(under), f = under - n;
    // A tray moves its pile by one place at a time, out of the way of the next.
    const drop = (n + (s < 1 ? 1 - smooth((1 - f) / 0.35) : smooth(f / 0.35))) * PILE;
    // Lower piles are painted first: in a tray by depth, on the belt from the far end.
    const home = s < 1 ? low : s > LAST + 1 ? pit : high;
    if (p.el.parentNode !== home) home === pit ? pit.append(p.el) : home.prepend(p.el);
    p.s = s;
    p.sheets.forEach(({ at: [dx, dy, a], el }, k) => {
      const r = (a * m * Math.PI) / 180, z = H + k * SHEET - drop;
      put(el, prism(P, front, turn(sheet, r, x + dx * m, dy * m), turn(crease, r, x + dx * m, dy * m), z, z + SHEET));
    });
  }

  /** The one bright pile: the one at the chosen place, or the finished one at the end. */
  function light() {
    const at = act === null || act < 0 ? LAST + 1 : act + 1;
    for (const p of piles) {
      const on = Math.round(p.s) === at;
      for (const q of p.sheets) q.el.sil.classList.toggle("hi", on);
    }
  }

  const B = register(stage, (dt, now) => {
    let moving = false;
    if (act !== null && act >= 0) {
      moving = stepS(hold, dt);
      t = hold.x;
    } else if (!reducedMotion()) {
      stepS(go, dt);
      t += go.x * Math.min(dt, 0.05);
      moving = true;
    }
    for (const p of piles.slice().sort((a, b) => wrap(b.i + t, COUNT) - wrap(a.i + t, COUNT))) drawPile(p, wrap(p.i + t, COUNT) - 1);
    let d = "";
    for (let x = BOX + 3 + wrap(t, 0.25) * PITCH; x < END - BOX - 2; x += PITCH / 4) d += seg(P(x, -BELT + 2.4, H), P(x, BELT - 2.4, H));
    slats.setAttribute("d", d);
    for (const q of gates) { drawGate(q, tval(q.z, now)); if (!tdone(q.z, now)) moving = true; }
    light();
    return moving;
  });
  bag.add(B.unregister);

  // Hit bands: each place's resting spot on the belt, nearest across the screen.
  const spots = NAMES.map((_, k) => P(k * PITCH, 0, H + 8));
  function hit([x, y]) {
    let best = 0;
    spots.forEach((p, k) => { if (Math.abs(p[0] - x) < Math.abs(spots[best][0] - x)) best = k; });
    return Math.abs(spots[best][0] - x) > 34 || Math.abs(spots[best][1] - y) > 70 ? -1 : best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), free = act === null || act < 0;
    act = a;
    if (a >= 0 && free) { hold.x = t; hold.v = go.x; hold.t = Math.ceil(t - 0.12); }
    if (a < 0) { go.x = 0; go.v = 0; go.t = speed; }
    for (const q of gates) {
      const d = Math.abs(q.k - a), lift = a < 1 || a > 4 ? 0 : d === 0 ? LIFT : d === 1 ? 4 : 0;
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
  name: "belt",
  means: "Untidy paperwork rides under four gates, squares up at each, and waits at the end for you.",
  rules: [1, 3, 4, 7, 8],
  range: [0.12, 0.22, 0.4],
  tour: [[116, 130], [181, 160], [246, 190], [290, 205], null],
  mount,
};
