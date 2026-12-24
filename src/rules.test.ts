import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyLane, FRAMES, holdsAt, isEmpty, LOOP, newDance, write } from './dance.ts';
import { GOODS, grant, hasGood } from './goods.ts';
import { grab, move, newLarry, PARTS, tip } from './larry.ts';
import { FACES, HATS, TUBES } from './parts.ts';
import { LONG, newSale, starsOf, STARS, step, type Happened, type Sale } from './sale.ts';
import { hasBeat, hasLot, hasPart, JOBS, jobOf, LOTS, newSave, plan, readSave, SLOTS, sold, wear } from './save.ts';

const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
/** Plays a sale; the hand goes straight for the nearest target. */
function run(seed: number, touch = true) {
  const r = newSale(false), l = newLarry(), rand = seeded(seed), all: Happened[] = [];
  for (let i = 0; i < 60 * (LONG + 2) && !r.over; i++) {
    const t = r.targets.find((x) => x.kind !== 'granny'), part = t && t.y < -190 ? 'head' : t?.side === -1 ? 'left' : 'right', swing = Math.sin(i / 5) * 60;
    for (const p of PARTS) r.held[p] = touch && !!t && p === part;
    move(l, 1 / 60, touch && t ? [{ part, x: t.x + swing, y: t.y }] : [], true);
    all.push(...step(r, l, 1 / 60, rand));
  }
  return { r, all, l };
}
test('a sale ends on time and pays for hits', () => {
  const { r, all } = run(7);
  assert.ok(r.over && r.points > 0);
  assert.equal(all.at(-1)!.is, 'end');
  assert.equal(all.reduce((n, h) => n + (h.is === 'hit' ? h.points : 0), 0), r.points);
});
test('leaving Larry alone does not earn a star', () => { for (let s = 1; s < 8; s++) assert.equal(starsOf(run(s, false).r.points), 0); });
test('Larry never blows up', () => { const { l } = run(11); for (const p of PARTS) assert.ok(Math.hypot(tip(l, p).x, tip(l, p).y) < 700); });
test('the first sale has no granny in the first 15 seconds', () => {
  for (let s = 1; s < 12; s++) { const r = newSale(true), l = newLarry(), rand = seeded(s); while (r.t < 14.9) { step(r, l, 1 / 60, rand); assert.ok(!r.targets.some((t) => t.kind === 'granny')); } }
});
test('the head can be grabbed and empty air cannot', () => { const l = newLarry(), h = tip(l, 'head'); assert.equal(grab(l, h.x, h.y), 'head'); assert.equal(grab(l, 900, 900), null); });
test('stars', () => { assert.equal(starsOf(STARS[0] - 1), 0); assert.equal(starsOf(STARS[2]), 3); });
test('a sale pays coins, doubles the first of the day and finishes a job', () => {
  const r: Sale = { ...newSale(false), points: 3000, count: { hat: 30, sign: 20, bird: 20, balloon: 20, boss: 9, granny: 0 }, most: 5, flings: 40, double: true };
  const a = sold(newSave(), r, new Date(2027, 5, 1)), b = sold(a.save, r, new Date(2027, 5, 1));
  assert.ok(a.paid.today && !b.paid.today && a.paid.done);
  assert.equal(a.save.job, 1);
  assert.equal(a.save.coins, a.paid.coins);
});
test('jobs open the free places and never run out', () => {
  assert.ok(hasLot(newSave(), 0) && !hasLot({ ...newSave(), packs: ['closet'] }, 3));
  LOTS.forEach((x, i) => { if (x.at !== undefined) assert.ok(x.at < JOBS.length && hasLot({ ...newSave(), job: x.at }, i)); });
  assert.ok(jobOf({ ...newSave(), job: 500 }).need > 0);
});
test('parts: coins buy, packs open, nothing else does', () => {
  const s = newSave(), paid = HATS.find((h) => h.cost)!, pack = HATS.find((h) => h.cost === undefined)!;
  assert.equal(wear(s, 'hat', paid.id), null);
  const rich = wear({ ...s, coins: paid.cost! + 1 }, 'hat', paid.id)!;
  assert.equal(rich.coins, 1);
  assert.ok(hasPart(rich, 'hat', paid.id));
  assert.equal(wear({ ...s, coins: 1e6 }, 'hat', pack.id), null);
  assert.equal(wear(grant(s, 'larrys_closet'), 'hat', pack.id)!.hat, pack.id);
  const inPack = [FACES, HATS, TUBES].flat().filter((x) => x.cost === undefined).length;
  assert.ok(GOODS.find((g) => g.sku === 'larrys_closet')!.line.includes(String(inPack)), `the shop has to promise ${inPack}`);
});
test('goods give what they sell, and only that', () => {
  const s = newSave();
  for (const g of GOODS) { assert.ok(!hasGood(s, g)); assert.ok(hasGood(grant(s, g.sku), g)); }
  assert.ok(hasBeat(grant(s, 'beat_box'), 7) && !hasBeat(s, 2));
});
test('a dance comes back where the finger was, and survives the save', () => {
  const d = newDance(0, 0);
  assert.ok(isEmpty(d));
  d.lanes[1] = emptyLane();
  for (let t = 1; t < 2; t += 1 / 60) write(d.lanes[1], t, { x: t * 50, y: -100 });
  const h = holdsAt(d, 1.5 + LOOP * 3)[0];
  assert.ok(!isEmpty(d));
  assert.equal(h.part, 'left');
  assert.ok(Math.abs(h.x - 75) < 6);
  assert.equal(holdsAt(d, 4).length, 0);
  assert.ok(d.lanes[1].length >= FRAMES);
  const back = readSave(JSON.stringify({ ...newSave(), dances: [d] }));
  assert.equal(back.dances.length, SLOTS);
  assert.deepEqual(back.dances[0], JSON.parse(JSON.stringify(d)));
});
test('broken saves start over; reminders only after a yes', () => {
  assert.deepEqual(readSave('{oops'), newSave());
  assert.equal(plan(newSave(), new Date()).length, 0);
  assert.equal(plan({ ...newSave(), nudge: 'on' }, new Date()).length, 3);
});
