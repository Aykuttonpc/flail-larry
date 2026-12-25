import type { Pack, Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/flail-larry/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[] };
export const GOODS: Good[] = [
  { sku: 'whole_lot', name: 'The Whole Lot', line: 'All three below, for less', usd: '$4.99', gives: ['closet', 'trip', 'beats'] },
  { sku: 'road_trip', name: 'Road Trip', line: '5 new places to flail', usd: '$2.99', gives: ['trip'] },
  { sku: 'larrys_closet', name: "Larry's Closet", line: '24 faces, hats and tubes', usd: '$1.99', gives: ['closet'] },
  { sku: 'beat_box', name: 'Beat Box', line: '6 more beats to dance to', usd: '$1.99', gives: ['beats'] },
];
export const SKUS = GOODS.map((g) => g.sku);
export const AGAIN: string[] = [];
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
/** Parts that can be tried for one round, best first. Beats already play in the dance page. */
export const TRY = ['larrys_closet', 'road_trip'];
export const untried = (s: Save) => TRY.filter((sku) => !s.tried.includes(sku) && !hasGood(s, GOODS.find((g) => g.sku === sku)!));
/** The game as it looks with this pack on. It is shown for a free round and only kept after a payment. */
export function lend(s: Save, sku: string): Save {
  const got = grant(s, sku);
  return sku === 'larrys_closet' ? { ...got, face: 'vamp', hat: 'viking', tube: 'bow' } : sku === 'road_trip' ? { ...got, place: 4 } : got;
}
