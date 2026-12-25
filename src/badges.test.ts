import assert from 'node:assert/strict';
import test from 'node:test';
import { BADGES, giftOf, nag, noted, prizeOf, WANTS } from './badges.ts';
import { CARD, claim, closest, onCard, stepOf, waiting, wantOf } from './climb.ts';
import { dayOf } from './days.ts';
import { newSave, plan, readSave } from './save.ts';
import { newSale } from './sale.ts';

const NOON = (d: number) => new Date(2027, 0, d, 12);
const dayFor = (id: string) => Array.from({ length: 14 }, (_, i) => NOON(i + 1)).find((d) => wantOf(WANTS, dayOf(d)).id === id)!;
test('an old save gets the new counters and keeps what it had', () => {
  const s = readSave('{"coins":77,"job":6,"sold":30}');
  assert.equal(s.coins, 77); assert.equal(s.birds, 0); assert.deepEqual(s.badges, {}); assert.ok(waiting(s, BADGES) > 0);
});
test('steps are collected one at a time and only once', () => {
  const b = BADGES[0]; let s = { ...newSave(), sold: b.at[1] };
  s = claim(s, b); assert.equal(stepOf(s, b).tier, 1); s = claim(s, b); assert.equal(stepOf(s, b).tier, 2); assert.equal(claim(s, b), s);
  s = claim({ ...s, sold: b.at[2] }, b); assert.ok(stepOf(s, b).all); assert.equal(claim(s, b), s);
});
test('every badge climbs, every prize grows and every order fits', () => {
  for (const b of BADGES) { assert.ok(b.at[0] < b.at[1] && b.at[1] < b.at[2]); for (const n of b.at) assert.ok(b.what(n).length <= 25, b.what(n)); }
  assert.ok(prizeOf(0) < prizeOf(1) && prizeOf(1) < prizeOf(2)); assert.ok(giftOf(CARD) > giftOf(1));
  for (const w of WANTS) assert.ok(w.text.length <= 22, w.text); assert.equal(closest(newSave(), BADGES), null);
});
test('one round counts everywhere, and the stamp is paid once a day', () => {
  const day = dayFor('birds'), r = { ...newSale(false), count: { hat: 12, sign: 2, bird: 9, balloon: 3, boss: 1, granny: 0 }, flings: 5 }, n = noted(newSave(), r, day);
  assert.equal(n.save.birds, 9); assert.equal(onCard(n.save.today), 1); assert.equal(n.save.coins, n.gift); assert.equal(noted(n.save, r, day).gift, 0);
  assert.equal(noted({ ...newSave(), today: { day: 0, got: 0, stamps: 6, last: 0 } }, r, day).gift, giftOf(CARD));
});
test('reminders name the order of the day they arrive on', () => {
  const now = NOON(5), s = { ...newSave(), nudge: 'on' as const, sold: BADGES[0].at[0] - 2 }, list = plan(s, now);
  assert.equal(list.length, 3); assert.ok(list[0].title.includes(wantOf(WANTS, dayOf(now) + 1).text)); assert.ok(list[1].title.includes(BADGES[0].name)); assert.ok(nag(s, 7, now) === undefined);
});
