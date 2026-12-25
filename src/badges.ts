import { chase, closest, noToday, onCard, wantOf, CARD, type Badge, type Want } from './climb.ts';
import { dayOf } from './days.ts';
import type { Sale } from './sale.ts';
import type { Save } from './save.ts';

const top = (s: Save) => Math.max(0, ...Object.values(s.best)), hats = (r: Sale) => r.count.hat + r.count.boss;
export const BADGES: readonly Badge<Save>[] = [
  { id: 'sold', name: 'Hat Trick', what: (n) => `Slap ${n} hats`, at: [25, 250, 1500], of: (s) => s.sold },
  { id: 'birds', name: 'Pigeon Feud', what: (n) => `Bonk ${n} pigeons`, at: [10, 75, 400], of: (s) => s.birds },
  { id: 'balloons', name: 'Party Pooper', what: (n) => `Pop ${n} balloons`, at: [15, 100, 500], of: (s) => s.balloons },
  { id: 'signs', name: 'Spin Doctor', what: (n) => `Spin ${n} signs`, at: [10, 80, 400], of: (s) => s.signs },
  { id: 'bosses', name: 'Boss Level', what: (n) => (n === 1 ? 'Slap the boss' : `Slap the boss ${n} times`), at: [1, 15, 75], of: (s) => s.bosses },
  { id: 'flings', name: 'Loose Arms', what: (n) => `Hit ${n} with a fling`, at: [20, 200, 1000], of: (s) => s.flings },
  { id: 'top', name: 'Top Seller', what: (n) => `${n.toLocaleString('en-US')} in one sale`, at: [3000, 7000, 12000], of: top },
  { id: 'job', name: 'Hard Worker', what: (n) => `Finish ${n} jobs`, at: [5, 15, 30], of: (s) => s.job },
  { id: 'days', name: 'Full Time', what: (n) => `Sell on ${n} days`, at: [3, 7, 30], of: (s) => s.streak.days },
];
export const WANTS: readonly (Want & { of: (r: Sale) => number })[] = [
  { id: 'hats', need: 35, text: 'slap 35 hats', short: 'hats', of: hats },
  { id: 'birds', need: 8, text: 'bonk 8 pigeons', short: 'pigeons', of: (r) => r.count.bird },
  { id: 'balloons', need: 10, text: 'pop 10 balloons', short: 'balloons', of: (r) => r.count.balloon },
  { id: 'signs', need: 8, text: 'spin 8 signs', short: 'signs', of: (r) => r.count.sign },
  { id: 'flings', need: 18, text: 'fling into 18 things', short: 'flings', of: (r) => r.flings },
  { id: 'sales', need: 4, text: 'hold 4 sales', short: 'sales', of: () => 1 },
];
export const freshCounts = () => ({ birds: 0, balloons: 0, signs: 0, bosses: 0, flings: 0, badges: {} as Record<string, number>, today: noToday() });
export const prizeOf = (tier: number) => [40, 120, 300][tier];
export const giftOf = (stamps: number) => (stamps % CARD ? 60 : 300);
/** Adds one sale to the counters and pays the stamp when today's order is filled. */
export function noted(s: Save, r: Sale, now: Date): { save: Save; gift: number } {
  const day = dayOf(now), want = wantOf(WANTS, day), today = chase(s.today, want, day, want.of(r)), gift = today.stamps > s.today.stamps ? giftOf(today.stamps) : 0;
  return { gift, save: { ...s, coins: s.coins + gift, birds: s.birds + r.count.bird, balloons: s.balloons + r.count.balloon, signs: s.signs + r.count.sign, bosses: s.bosses + r.count.boss, flings: s.flings + r.flings, today } };
}
/** What the reminders after one and three days say: that day's order, then the nearest badge. */
export function nag(s: Save, days: number, at: Date): [string, string] | undefined {
  if (days === 1) return [`Today's order: ${wantOf(WANTS, dayOf(at)).text}`, `Fill it for stamp ${(onCard(s.today) % CARD) + 1} of ${CARD}. The first sale pays double.`];
  const near = days === 3 ? closest(s, BADGES) : null;
  return near ? [`So close to the ${near.badge.name} badge`, `${near.badge.what(near.step.need)}. Larry is at ${near.step.have}.`] : undefined;
}
