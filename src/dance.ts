import { PARTS, type Hold } from './larry.ts';
import type { Dance } from './save.ts';

/** A dance is 16 beats at 120 a minute, the same length as every beat loop. */
export const LOOP = 8, RATE = 15, OFF = 9999, FRAMES = LOOP * RATE;
export const newDance = (beat: number, place: number): Dance => ({ beat, place, lanes: [[], [], []] });
export const emptyLane = (): number[] => Array(FRAMES * 2).fill(OFF);
export function write(lane: number[], t: number, hold: { x: number; y: number } | null) {
  const i = Math.floor((t % LOOP) * RATE) * 2;
  lane[i] = hold ? Math.round(hold.x) : OFF; lane[i + 1] = hold ? Math.round(hold.y) : OFF;
}
/** Where the recorded fingers are at a moment, `skip` leaves out the lane that is being recorded. */
export function holdsAt(d: Dance, t: number, skip = -1): Hold[] {
  const f = ((t % LOOP) + LOOP) % LOOP * RATE, i = Math.floor(f), q = f - i, out: Hold[] = [];
  d.lanes.forEach((lane, n) => {
    if (n === skip || !lane.length) return;
    const a = lane[i * 2], b = lane[i * 2 + 1], j = ((i + 1) % FRAMES) * 2, c = lane[j], e = lane[j + 1];
    if (a === OFF || a === undefined) return;
    out.push({ part: PARTS[n], x: c === OFF ? a : a + (c - a) * q, y: c === OFF ? b : b + (e - b) * q });
  });
  return out;
}
export const isEmpty = (d: Dance) => d.lanes.every((l) => !l.some((n) => n !== OFF));
