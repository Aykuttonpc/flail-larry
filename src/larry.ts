/** The tube man as a chain of points. The fan is at 0, 0 and up is negative, in units where the lot is 400 wide. */
export type Dot = { x: number; y: number; px: number; py: number };
export type Part = 'head' | 'left' | 'right';
export type Hold = { part: Part; x: number; y: number };
export type Larry = { body: Dot[]; left: Dot[]; right: Dot[]; t: number; rest: number; blow: number };
export const PARTS: Part[] = ['head', 'left', 'right'];
export const BODY = 9, ARM = 5, SEG = 33, REACH = 27, SHOULDER = 5, STEP = 1 / 60;
const PULL = 950;

const dot = (x: number, y: number): Dot => ({ x, y, px: x, py: y });
export const newLarry = (): Larry => ({
  body: Array.from({ length: BODY }, (_, i) => dot(0, -i * SEG)), t: 0, rest: 0, blow: 0,
  left: Array.from({ length: ARM }, (_, i) => dot(-i * REACH * 0.8, -SHOULDER * SEG - i * 8)), right: Array.from({ length: ARM }, (_, i) => dot(i * REACH * 0.8, -SHOULDER * SEG - i * 8)),
});
const chain = (l: Larry, p: Part) => (p === 'head' ? l.body : p === 'left' ? l.left : l.right);
export const tip = (l: Larry, p: Part) => { const c = chain(l, p); return c[c.length - 1]; };
/** How fast the end of a part moves, in units a second. */
export const speed = (l: Larry, p: Part) => { const d = tip(l, p); return Math.hypot(d.x - d.px, d.y - d.py) / STEP; };

function link(a: Dot, b: Dot, long: number, fixed: boolean) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, off = (d - long) / d;
  if (fixed) { b.x -= dx * off; b.y -= dy * off; return; }
  a.x += dx * off * 0.5; a.y += dy * off * 0.5; b.x -= dx * off * 0.5; b.y -= dy * off * 0.5;
}
function tick(l: Larry, holds: Hold[]) {
  const { body, left, right } = l, t = l.t, grow = 1 + l.blow * 0.14, seg = SEG * grow;
  const gust = Math.sin(t * 1.7) * 0.5 + Math.sin(t * 2.9 + 1) * 0.35 + Math.sin(t * 5.3 + 2) * 0.25;
  const go = (d: Dot, ax: number, ay: number) => { const vx = (d.x - d.px) * 0.985, vy = (d.y - d.py) * 0.985; d.px = d.x; d.py = d.y; d.x += vx + ax * STEP * STEP; d.y += vy + ay * STEP * STEP; };
  // The air pushes along the tube, so a bent tube wants to stand up again and overshoots.
  for (let i = 1; i < BODY; i++) {
    const a = body[i - 1], b = body[i], up = 1.25 + l.blow * 0.9 + Math.sin(t * 9 - i * 0.9) * 0.28 * (1 - l.blow * 0.6);
    go(b, gust * PULL * 0.25 * (i / BODY) + (b.x - a.x) * 2, PULL * (1 - up * 1.05));
  }
  for (const [arm, s] of [[left, -1], [right, 1]] as const) for (let i = 1; i < ARM; i++) go(arm[i], s * PULL * (0.3 + 0.25 * Math.sin(t * 6 + s)) + gust * PULL * 0.3, PULL * (0.25 - 0.55 * Math.max(0, Math.sin(t * 7.3 + i * 0.8 + s * 1.3)) - l.blow * 0.7));
  for (let n = 0; n < 5; n++) {
    body[0].x = 0; body[0].y = 0;
    for (const h of holds) {
      const d = tip(l, h.part), far = Math.hypot(h.x, h.y) || 1, most = h.part === 'head' ? (BODY - 1) * seg : SHOULDER * seg + (ARM - 1) * REACH, q = Math.min(1, most / far);
      d.x += (h.x * q - d.x) * 0.5; d.y += (Math.min(-8, h.y * q) - d.y) * 0.5;
    }
    for (let i = 1; i < BODY; i++) link(body[i - 1], body[i], seg, i === 1);
    for (const arm of [left, right]) {
      const s = body[SHOULDER]; arm[0].x = s.x; arm[0].y = s.y;
      for (let i = ARM - 1; i > 1; i--) link(arm[i - 1], arm[i], REACH, false);
      const dx = arm[1].x - s.x, dy = arm[1].y - s.y, d = Math.hypot(dx, dy) || 1e-6, off = (d - REACH) / d;
      arm[1].x -= dx * off * 0.7; arm[1].y -= dy * off * 0.7; s.x += dx * off * 0.3; s.y += dy * off * 0.3;
    }
  }
  // Full of air, the tube never folds flat onto itself.
  for (let i = 2; i < BODY; i++) { const a = body[i - 2], b = body[i - 1], c = body[i], k = i === 2 ? 0.05 : 0.02 + l.blow * 0.03; c.x += (2 * b.x - a.x - c.x) * k; c.y += (2 * b.y - a.y - c.y) * k; }
  body[1].x *= 0.94;
  for (const c of [body, left, right]) for (const d of c) if (d.y > -4 && d !== body[0]) { d.y = -4; d.px = d.x - (d.x - d.px) * 0.6; }
}
export function move(l: Larry, dt: number, holds: Hold[], fan: boolean) {
  l.rest = Math.min(0.1, l.rest + dt);
  while (l.rest >= STEP) { l.rest -= STEP; l.t += STEP; l.blow += ((fan ? 1 : 0) - l.blow) * 0.12; tick(l, holds); }
}
/** The part under the finger; far from the tube it is the fan button. */
export function grab(l: Larry, x: number, y: number): Part | null {
  let best: Part | null = null, near = 74;
  for (const p of PARTS) { const d = tip(l, p), q = Math.hypot(d.x - x, d.y - y); if (q < near) { near = q; best = p; } }
  if (best) return best;
  if (l.body.some((d, i) => i > 1 && Math.hypot(d.x - x, d.y - y) < 46)) return 'head';
  for (const p of ['left', 'right'] as const) if (chain(l, p).some((d) => Math.hypot(d.x - x, d.y - y) < 34)) return p;
  return null;
}
