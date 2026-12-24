import { PARTS, speed, tip, type Larry, type Part } from './larry.ts';

/** 45 seconds of slapping whatever comes near the lot. Nobody can lose, only sell less. */
export type Kind = 'hat' | 'sign' | 'bird' | 'balloon' | 'boss' | 'granny';
export type Target = { id: number; kind: Kind; side: -1 | 1; x: number; y: number; r: number; age: number; stay: number; look: number; spot: number };
export type Sale = {
  t: number; first: boolean; points: number; times: number; last: Kind | null; targets: Target[]; next: number; ids: number; over: boolean;
  hot: Record<Part, number>; held: Record<Part, boolean>; count: Record<Kind, number>; flings: number; most: number; pair: number; cool: number; double: boolean;
};
export type Happened = { is: 'hit'; target: Target; points: number; fling: boolean; up: boolean } | { is: 'oops'; target: Target } | { is: 'missed'; target: Target } | { is: 'end' };
export const LONG = 45, STARS = [2000, 6000, 10000], COOL = 2.4, MOST = 5;
const WORTH: Record<Kind, number> = { hat: 50, sign: 20, bird: 60, balloon: 30, boss: 150, granny: 0 };
const IN = 0.55;
export const starsOf = (points: number) => STARS.filter((n) => points >= n).length;
export const newSale = (first: boolean): Sale => ({
  t: 0, first, points: 0, times: 1, last: null, targets: [], next: 0.35, ids: 0, over: false, flings: 0, most: 1, pair: -9, cool: -9, double: false,
  hot: { head: 0, left: 0, right: 0 }, held: { head: false, left: false, right: false }, count: { hat: 0, sign: 0, bird: 0, balloon: 0, boss: 0, granny: 0 },
});
export const life = (t: Target) => t.stay + IN * 2;
function place(t: Target) {
  const inn = Math.min(1, t.age / IN), out = Math.max(0, (t.age - IN - t.stay) / IN), ease = 1 - (1 - inn) ** 3, away = 1 - ease + out * out;
  if (t.kind === 'bird') { t.x = -t.side * (230 - (460 * t.age) / life(t)); t.y = -t.spot + Math.sin(t.age * 5) * 12; }
  else if (t.kind === 'balloon') { t.x = t.side * (150 + Math.sin(t.age * 2.2) * 14); t.y = 30 - (t.age / life(t)) * 470; }
  else if (t.kind === 'sign') { t.x = t.side * (158 + away * 110); t.y = -t.spot; }
  else { t.x = t.side * (t.spot + away * (260 - t.spot)); t.y = -128 - Math.abs(Math.sin(t.age * 9)) * (inn < 1 || out > 0 ? 9 : 2); }
}
export function spawn(s: Sale, rand: () => number): Target {
  const p = s.t / LONG, n = s.ids, pickOf = rand();
  let kind: Kind = pickOf < 0.42 ? 'hat' : pickOf < 0.6 ? 'sign' : pickOf < 0.74 ? 'balloon' : pickOf < 0.88 ? 'bird' : pickOf < 0.94 ? 'boss' : 'granny';
  if (s.first && n < 6) kind = (['hat', 'hat', 'sign', 'hat', 'balloon', 'bird'] as const)[n];
  if (kind === 'granny' && (s.first ? s.t < 15 : s.t < 6)) kind = 'hat';
  if (p > 0.3 && kind === 'hat' && rand() < 0.22) kind = 'granny';
  let side: -1 | 1 = n === 0 ? 1 : rand() < 0.5 ? -1 : 1;
  const busy = (q: number) => s.targets.some((t) => t.side === q && ground(t.kind) === ground(kind) && t.kind !== 'bird');
  if (busy(side) && !busy(-side)) side = -side as -1 | 1;
  const t: Target = { id: ++s.ids, kind, side, x: 999, y: 0, r: kind === 'balloon' ? 30 : kind === 'bird' ? 28 : 32, age: 0, stay: (kind === 'bird' || kind === 'balloon' ? 1 : 0) + (kind === 'boss' ? 2 : s.first && n < 4 ? 6 : 3 - 1.9 * p), look: Math.floor(rand() * 60), spot: kind === 'bird' ? 262 + rand() * 40 : kind === 'sign' ? 205 + rand() * 45 : 112 + rand() * 44 };
  place(t); s.targets.push(t);
  return t;
}
const ground = (k: Kind) => k === 'hat' || k === 'boss' || k === 'granny';
export function step(s: Sale, l: Larry, dt: number, rand: () => number): Happened[] {
  if (s.over) return [];
  const out: Happened[] = [];
  s.t += dt;
  for (const p of PARTS) s.hot[p] = s.held[p] ? 1.1 : Math.max(0, s.hot[p] - dt);
  if (s.t >= LONG) { s.over = true; return [{ is: 'end' }]; }
  s.next -= dt;
  // The price drops again when nothing is hit for a while.
  if (s.times > 1 && s.t - Math.max(s.pair, s.cool) > COOL) { s.times--; s.cool = s.t; }
  if (s.next <= 0 && s.targets.length < 6) { spawn(s, rand); s.next = (s.first && s.ids < 4 ? 1.4 : (s.first ? 1.05 : 0.9) - 0.48 * (s.t / LONG)) * (0.8 + rand() * 0.4); }
  for (const t of [...s.targets]) {
    t.age += dt; place(t);
    if (t.age > life(t)) { s.targets.splice(s.targets.indexOf(t), 1); if (t.kind !== 'granny') out.push({ is: 'missed', target: t }); continue; }
    // A tube that only waves in the wind hits nothing; it has to be thrown.
    const by = PARTS.find((p) => s.hot[p] > 0 && speed(l, p) > 130 && Math.hypot(tip(l, p).x - t.x, tip(l, p).y - t.y) < t.r + (p === 'head' ? 30 : 17));
    if (!by) continue;
    s.targets.splice(s.targets.indexOf(t), 1); s.count[t.kind]++;
    if (t.kind === 'granny') { s.times = 1; s.last = null; out.push({ is: 'oops', target: t }); continue; }
    const fling = !s.held[by], was = s.times;
    // The same thing twice keeps the price, something else raises it.
    if (s.last && s.last !== t.kind) s.times = Math.min(MOST, s.times + 1);
    s.last = t.kind; s.most = Math.max(s.most, s.times);
    if (fling) s.flings++;
    if (s.t - s.pair < 0.3) s.double = true;
    s.pair = s.t;
    const points = Math.round(WORTH[t.kind] * s.times * (fling ? 1.5 : 1));
    s.points += points;
    out.push({ is: 'hit', target: t, points, fling, up: s.times > was });
  }
  return out;
}
