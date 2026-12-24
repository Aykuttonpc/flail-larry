import { E, e, INK, k, l, P, p, R, S, star, type Mark } from './pen.ts';
import type { Kind } from './sale.ts';

/** `body` hangs on the target, `top` is the part that flies off when it is slapped; both are drawn around the point that has to be hit. */
export type Figure = { body: Mark[]; top: Mark[] };
const SKIN = ['#FFD9B8', '#F2B07E', '#C98352', '#8A5533'], SHIRT = ['#FF6FA8', '#7ED957', '#FFCC00', '#8A3FFC', '#FF7A1A', '#FFFFFF', '#2EE6A8'], PANTS = ['#2F4B8F', '#5A3217', '#4B4B66', '#0B6B45'];
const W = '#FFFFFF';
// The hat is at 0, 0, the head right below it and the feet 128 lower.
function person(n: number, boss: boolean): Figure {
  const skin = SKIN[n % 4], shirt = boss ? '#3A3560' : SHIRT[n % 7], pants = boss ? '#3A3560' : PANTS[(n >> 1) % 4], fat = boss ? 8 : (n % 3) * 4;
  const body = [
    R(pants, -17, 86, 14, 38, 4), R(pants, 3, 86, 14, 38, 4), R(INK, -23, 117, 21, 10, 5), R(INK, 2, 117, 21, 10, 5),
    S(shirt, -18 - fat, 46, 0, 40, 18 + fat, 46, 21 + fat, 74, 17 + fat, 94, 0, 97, -17 - fat, 94, -21 - fat, 74),
    l(INK, 13, -18 - fat, 53, -33 - fat, 68, -28 - fat, 84), l(shirt, 6, -18 - fat, 53, -33 - fat, 68, -28 - fat, 84), l(INK, 13, 18 + fat, 53, 34 + fat, 62, 32 + fat, 46), l(shirt, 6, 18 + fat, 53, 34 + fat, 62, 32 + fat, 46), E(skin, -28 - fat, 86, 6), E(skin, 32 + fat, 42, 6),
    E(skin, 0, 20, 21, 23), e(INK, -8, 17, 3, 4.4), e(INK, 8, 17, 3, 4.4),
  ];
  if (boss) body.push(p(W, -9, 43, 9, 43, 0, 62), P('#FF3B30', -4, 46, 4, 46, 6, 66, 0, 72, -6, 66), k(INK, 5, -15, 8, -4, 12), k(INK, 5, 15, 8, 4, 12), S('#5A3217', 0, 25, 12, 22, 22, 29, 12, 33, 0, 30, -12, 33, -22, 29, -12, 22));
  else body.push(...([[l(INK, 4, -8, 28, 0, 34, 8, 28)], [E(INK, 0, 31, 5, 6)], [k(INK, 4, -6, 31, 7, 29)]] as Mark[][])[n % 3], ...(n % 5 === 0 ? [p('rgba(255,255,255,1)', ...star(0, 68, 11, 5))] : n % 5 === 1 ? [k(W, 5, -17 - fat, 64, 17 + fat, 64), k(W, 5, -18 - fat, 78, 18 + fat, 78)] : []));
  const c = ['#00B2FF', '#FF3B30', '#7ED957', '#FFCC00', '#FF6FA8'][(n >> 2) % 5];
  const tops: Mark[][] = [
    [S(c, -23, 6, -21, -14, 0, -23, 21, -14, 23, 6), P(W, 6, 0, 38, 1, 38, 8, 6, 8)],
    [S(c, -18, 2, -15, -22, 0, -20, 15, -22, 18, 2), S(c, -36, 0, 0, -4, 36, 0, 20, 10, -20, 10), k(INK, 5, -16, -3, 16, -3)],
    [E(c, 0, -26, 8), S(c, -23, 4, -18, -16, 0, -22, 18, -16, 23, 4), R(W, -25, -2, 50, 11, 5)],
    [S(c, -20, 4, -16, -14, 0, -19, 16, -14, 20, 4), S(c, -34, 8, -18, -2, 18, -2, 34, 8, 0, 12), E('#FF6FA8', 13, -5, 6)],
  ];
  return { body, top: boss ? [R('#3A3560', -18, -34, 36, 38, 4), p('#FF3B30', -16, -8, 16, -8, 16, -1, -16, -1), R('#3A3560', -31, -1, 62, 9, 4)] : tops[n % 4] };
}
const granny = (n: number): Figure => ({
  body: [
    R('#FFB3D1', -13, 100, 10, 20, 3), R('#FFB3D1', 3, 100, 10, 20, 3), R(INK, -19, 117, 17, 9, 4), R(INK, 2, 117, 17, 9, 4), S('#8A3FFC', -20, 46, 0, 40, 20, 46, 29, 102, 0, 108, -29, 102), ...[-14, 0, 14].flatMap((x, i) => [e('#FFCC00', x, 62 + (i % 2) * 14, 3.4), e('#FFCC00', x + 5, 88 - (i % 2) * 6, 3.4)]),
    l(INK, 13, 18, 53, 34, 66, 38, 78), l('#8A3FFC', 6, 18, 53, 34, 66, 38, 78), E(SKIN[n % 4], 38, 80, 6), l(INK, 6, 38, 124, 38, 72, 47, 66, 50, 76), R('#FF6FA8', -46, 74, 26, 20, 6), l(INK, 4, -41, 74, -33, 58, -25, 74),
    S('#E9ECF5', -26, 24, -26, 4, 0, -10, 26, 4, 26, 24, 14, 38, -14, 38), E('#E9ECF5', 0, -13, 13, 11), E(SKIN[n % 4], 0, 21, 18, 19), E('rgb(207,246,255)', -8, 17, 7), E('rgb(207,246,255)', 8, 17, 7), e(INK, -8, 18, 2.4), e(INK, 8, 18, 2.4), l(INK, 4, -7, 30, 0, 34, 7, 30), e('#FF9BB5', -14, 27, 3), e('#FF9BB5', 14, 27, 3),
  ], top: [],
});
const sign = (n: number, tall: number): Figure => {
  const c = ['#FFCC00', '#7ED957', '#FF6FA8', '#00D2FF'][n % 4], face = [
    [l(INK, 7, 11, -11, 0, -16, -10, -9, 0, 0, 10, 9, 0, 16, -11, 11), k(INK, 5, 0, -23, 0, 23)], [E(INK, -10, -10, 5), E(INK, 10, 10, 5), k(INK, 7, 11, -17, -11, 17)], [P('#FFFFFF', ...star(0, 0, 20, 9))], [k(INK, 8, 0, -17, 0, 14), k(INK, 8, -13, 3, 0, 17, 13, 3)],
  ][(n >> 2) % 4];
  return { body: [R('#C8D0E0', -4, 26, 8, tall - 26, 2)], top: [P(c, ...star(0, 0, 40, 31, 12)), ...face] };
};
const bird: Figure = { body: [], top: [
  P('#FF7A1A', 24, -5, 40, 1, 24, 6), S('#9AA7C7', -30, -2, -12, -12, 10, -19, 27, -14, 28, 6, 8, 18, -14, 13, -40, 14), S('#6D7BA6', -16, -4, 4, -8, 2, 6, -22, 12), e('#2EE6A8', 17, 7, 9, 4, -0.4), E(W, 18, -8, 7), e(INK, 20, -8, 3), k('#FF7A1A', 4, -2, 18, -5, 27), k('#FF7A1A', 4, 8, 18, 6, 27),
] };
const balloon = (n: number): Figure => { const c = ['#FF3B30', '#8A3FFC', '#FF6FA8', '#2EE6A8', '#FFCC00'][n % 5]; return { body: [], top: [l(INK, 3, 0, 34, 6, 50, -4, 64, 3, 80), P(c, -6, 38, 0, 28, 6, 38), S(c, 0, -34, 22, -24, 28, -2, 16, 22, 0, 32, -16, 22, -28, -2, -22, -24), l('#FFFFFF', 6, -14, -12, -9, -20)] }; };
export const figure = (kind: Kind, look: number, spot: number): Figure => (kind === 'sign' ? sign(look, spot) : kind === 'bird' ? bird : kind === 'balloon' ? balloon(look) : kind === 'granny' ? granny(look) : person(look, kind === 'boss'));

