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
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
