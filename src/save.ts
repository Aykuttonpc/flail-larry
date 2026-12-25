import { freshCounts, nag } from './badges.ts';
import { dayOf, noStreak, visit, type Streak } from './days.ts';
import { FACES, HATS, partOf, TUBES, type Slot } from './parts.ts';
import { starsOf, type Sale } from './sale.ts';

export type Pack = 'closet' | 'trip' | 'beats';
export const PACKS: Pack[] = ['closet', 'trip', 'beats'];
/** One finger path for the head and one for each hand: x and y, 15 times a second, OFF where nothing was held. */
export type Dance = { beat: number; place: number; lanes: [number[], number[], number[]] };
export type Save = {
  coins: number; job: number; plays: number; best: Record<number, number>; place: number; face: string; hat: string; tube: string; owned: string[]; packs: Pack[]; tried: string[];
  dances: (Dance | null)[]; nudge: 'new' | 'on' | 'off'; streak: Streak; sold: number;
} & ReturnType<typeof freshCounts>;
export const SLOTS = 12;
export const newSave = (): Save => ({ coins: 0, job: 0, plays: 0, best: {}, place: 0, face: FACES[0].id, hat: HATS[0].id, tube: TUBES[0].id, owned: [], packs: [], tried: [], dances: Array(SLOTS).fill(null), nudge: 'new', streak: noStreak(), sold: 0, ...freshCounts() });
export function readSave(text: string | null): Save {
  const s = newSave();
  try { const old = text ? JSON.parse(text) : null; if (old && typeof old === 'object') { Object.assign(s, old); s.dances = Array.from({ length: SLOTS }, (_, i) => old.dances?.[i] ?? null); s.packs = PACKS.filter((p) => old.packs?.includes(p)); } } catch {}
  return s;
}

export type Lot = { name: string; at?: number };
/** `at` is the number of finished jobs that opens a lot; the others come with the road trip. */
export const LOTS: Lot[] = [{ name: "Larry's Cars", at: 0 }, { name: 'Taco Opening', at: 5 }, { name: 'Wash-O-Rama', at: 12 }, { name: 'Mattress Barn' }, { name: 'Boom Town' }, { name: 'Vegas, Kind Of' }, { name: 'Gator Motel' }, { name: 'Moon Lot' }];
export const hasLot = (s: Save, i: number) => (LOTS[i].at === undefined ? s.packs.includes('trip') : s.job >= LOTS[i].at!);
export const BEATS = ['Disco', 'Polka', 'Surf', 'Trap', 'Mambo', 'Metal', 'Hoedown', 'Robot'];
export const hasBeat = (s: Save, i: number) => i < 2 || s.packs.includes('beats');
export const hasPart = (s: Save, slot: Slot, id: string) => { const p = partOf(slot, id); return p.cost === 0 || (p.cost === undefined ? s.packs.includes('closet') : s.owned.includes(`${slot}:${id}`)); };
/** Buys a part when needed and puts it on; null when it cannot be paid. */
export function wear(s: Save, slot: Slot, id: string): Save | null {
  if (hasPart(s, slot, id)) return { ...s, [slot]: id };
  const cost = partOf(slot, id).cost;
  return cost === undefined || s.coins < cost ? null : { ...s, coins: s.coins - cost, owned: [...s.owned, `${slot}:${id}`], [slot]: id };
}

export type Job = { text: string; need: number; pay: number; of: (r: Sale) => number };
const hats = (r: Sale) => r.count.hat + r.count.boss;
const J = (text: string, need: number, pay: number, of: Job['of']): Job => ({ text, need, pay, of });
export const JOBS: Job[] = [
  J('Slap 3 hats', 3, 30, hats), J('Score 1,500', 1500, 30, (r) => r.points), J('Spin 2 signs', 2, 30, (r) => r.count.sign), J('Pop 3 balloons', 3, 40, (r) => r.count.balloon), J('Get a x3 price', 3, 40, (r) => r.most),
  J('Hit 4 things with a fling', 4, 40, (r) => r.flings), J('Slap 12 hats', 12, 50, hats), J('Bonk 4 pigeons', 4, 50, (r) => r.count.bird), J('Score 4,000', 4000, 50, (r) => r.points), J('Slap the boss', 1, 50, (r) => r.count.boss),
  J('Hit 2 things at once', 1, 60, (r) => (r.double ? 1 : 0)), J('Get a x5 price', 5, 60, (r) => r.most), J('Spin 5 signs', 5, 60, (r) => r.count.sign), J('Pop 7 balloons', 7, 60, (r) => r.count.balloon), J('Hit 10 things with a fling', 10, 70, (r) => r.flings),
  J('Score 6,000', 6000, 70, (r) => r.points), J('Slap 22 hats', 22, 80, hats), J('Bonk 8 pigeons', 8, 80, (r) => r.count.bird), J('Slap the boss twice', 2, 80, (r) => r.count.boss), J('Score 8,000', 8000, 90, (r) => r.points),
  J('Spin 10 signs', 10, 90, (r) => r.count.sign), J('Hit 18 things with a fling', 18, 100, (r) => r.flings), J('Slap the boss 4 times', 4, 100, (r) => r.count.boss), J('Score 10,000', 10000, 120, (r) => r.points),
];
const endless = (s: Save) => 7000 + ((s.job - JOBS.length) % 9) * 500;
/** After the list there is always one more job, a little harder every time. */
export const jobOf = (s: Save): Job => JOBS[s.job] ?? J(`Score ${endless(s).toLocaleString('en-US')}`, endless(s), 60, (r) => r.points);

export type Paid = { coins: number; best: boolean; stars: number; done: Job | null; today: boolean; opened: number };
export function sold(s: Save, r: Sale, now: Date): { save: Save; paid: Paid } {
  const job = jobOf(s), done = job.of(r) >= job.need, today = visit(s.streak, dayOf(now)), fresh = today !== s.streak, before = s.best[s.place] ?? 0;
  const base = Math.max(1, Math.round(r.points / 150)), coins = base * (fresh ? 2 : 1) + (done ? job.pay : 0), next = done ? s.job + 1 : s.job;
  return {
    save: { ...s, coins: s.coins + coins, job: next, plays: s.plays + 1, streak: today, sold: s.sold + hats(r), best: { ...s.best, [s.place]: Math.max(before, r.points) } },
    paid: { coins, best: before > 0 && r.points > before, stars: starsOf(r.points), done: done ? job : null, today: fresh, opened: done ? LOTS.findIndex((l) => l.at === next && next > 0) : -1 },
  };
}
export function plan(s: Save, now: Date) {
  if (s.nudge !== 'on') return [];
  const at = (days: number) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(18, 20, 0, 0); return d; };
  const list = [
    { at: at(1), title: 'Larry is half full', body: 'The first sale of the day pays double.' }, { at: at(3), title: 'It is very quiet at the lot', body: 'Someone walked by with a hat. An unslapped hat.' }, { at: at(7), title: 'Larry has been waving for a week', body: 'He thinks you are coming back.' },
  ];
  return list.map((n, i) => { const own = nag(s, [1, 3, 7][i], n.at); return own ? { ...n, title: own[0], body: own[1] } : n; });
}
