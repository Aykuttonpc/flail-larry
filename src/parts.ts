import { E, e, INK, k, l, P, p, R, r, S, s, star, type Mark } from './pen.ts';

/** `cost` 0 is free, a number is paid with coins, none means it comes with the closet. */
export type Slot = 'face' | 'hat' | 'tube';
export type PartOf = { id: string; name: string; cost?: number };
export type Drawn = PartOf & { marks: () => Mark[] };
export type Tube = PartOf & { bands: string[] };

// A face is drawn around 0, 0 on a tube 54 wide.
const W = '#FFFFFF', RED = '#FF3B30', PINKY = '#FF6FA8';
const eyes = {
  round: () => [E(W, -11, -9, 10, 12), E(W, 11, -9, 10, 12), e(INK, -9, -7, 4.5, 5.5), e(INK, 13, -7, 4.5, 5.5)],
  dizzy: () => [E(W, -11, -9, 11, 13), E(W, 11, -11, 9, 10), e(INK, -14, -13, 4), e(INK, 14, -7, 4)],
  dots: () => [e(INK, -11, -8, 5, 7), e(INK, 11, -8, 5, 7), e(W, -9, -11, 1.8), e(W, 13, -11, 1.8)],
  sleepy: () => [E(W, -11, -8, 10, 10), E(W, 11, -8, 10, 10), e(INK, -11, -4, 4), e(INK, 11, -4, 4), p(INK, -22, -20, 0, -20, 0, -8, -22, -8), p(INK, 0, -20, 22, -20, 22, -8, 0, -8)],
  mad: () => [E(W, -11, -7, 10, 10), E(W, 11, -7, 10, 10), e(INK, -8, -6, 4), e(INK, 8, -6, 4), k(INK, 7, -23, -23, -3, -13), k(INK, 7, 23, -23, 3, -13)],
  happy: () => [l(INK, 5, -20, -6, -11, -16, -2, -6), l(INK, 5, 2, -6, 11, -16, 20, -6)],
  shades: () => [R(INK, -25, -19, 23, 17, 6), R(INK, 2, -19, 23, 17, 6), k(INK, 6, -26, -16, 26, -16), k('#7FE3FF', 4, -19, -9, -13, -15), k('#7FE3FF', 4, 8, -9, 14, -15)],
  one: () => [E(W, 0, -9, 17, 17), e('#00B2FF', 1, -8, 9), e(INK, 1, -8, 5), e(W, 4, -12, 2.4)],
  stars: () => [P('#FFCC00', ...star(-12, -9, 13, 6)), P('#FFCC00', ...star(12, -9, 13, 6))],
  hearts: () => [-12, 12].map((x) => S(RED, x, 2, x - 11, -9, x - 8, -19, x, -14, x + 8, -19, x + 11, -9)),
  cash: () => [-12, 12].flatMap((x) => [E('#7ED957', x, -9, 11, 12), l(INK, 3.6, x + 4, -14, x - 3, -14, x - 3, -9, x + 3, -8, x + 3, -3, x - 4, -3), k(INK, 3, x, -18, x, 0)]),
  cross: () => [-12, 12].flatMap((x) => [k(INK, 6, x - 7, -16, x + 7, -2), k(INK, 6, x + 7, -16, x - 7, -2)]),
  wide: () => [E(W, -12, -10, 12, 14), E(W, 12, -10, 12, 14), e(INK, -12, -10, 2.6), e(INK, 12, -10, 2.6)],
  wink: () => [E(W, -11, -9, 10, 12), e(INK, -9, -7, 5), l(INK, 5, 3, -7, 12, -12, 21, -7)],
  lash: () => [E(W, -11, -8, 10, 11), E(W, 11, -8, 10, 11), e('#8A3FFC', -10, -6, 5), e('#8A3FFC', 12, -6, 5), ...[-1, 1].flatMap((q) => [k(INK, 3.4, q * 18, -16, q * 25, -22), k(INK, 3.4, q * 11, -20, q * 13, -28)])],
};
const mouths = {
  grin: () => [S(INK, -17, 7, 17, 7, 13, 22, 0, 27, -13, 22), s(RED, -9, 20, 0, 16, 9, 20, 0, 25), p(W, -13, 8, 13, 8, 11, 12, -11, 12)],
  yell: () => [E(INK, 0, 16, 12, 13), e(RED, 0, 22, 7, 5)],
  smile: () => [l(INK, 5.5, -14, 8, 0, 19, 14, 8)],
  flat: () => [k(INK, 5.5, -12, 13, 12, 13)],
  sad: () => [l(INK, 5.5, -12, 18, 0, 9, 12, 18)],
  tongue: () => [l(INK, 5.5, -15, 8, 0, 15, 15, 8), S(PINKY, 0, 13, 13, 12, 13, 26, 6, 31, 0, 25)],
  teeth: () => [R(W, -17, 6, 34, 15, 5), k(INK, 3, -6, 7, -6, 20), k(INK, 3, 6, 7, 6, 20), k(INK, 3, -16, 13.5, 16, 13.5)],
  tash: () => [S('#5A3217', 0, 5, 12, 2, 26, 11, 14, 15, 0, 11, -14, 15, -26, 11, -12, 2), l(INK, 5, -7, 20, 0, 23, 7, 20)],
  kiss: () => [S(RED, 0, 8, 9, 5, 12, 13, 5, 22, 0, 24, -5, 22, -12, 13, -9, 5), k(INK, 3, -6, 14, 6, 14)],
  fang: () => [l(INK, 5.5, -15, 9, 0, 15, 15, 9), P(W, -11, 12, -3, 14, -7, 24), P(W, 11, 12, 3, 14, 7, 24)],
  tooth: () => [S(INK, -17, 7, 17, 7, 12, 23, -12, 23), r(W, -5, 7, 10, 9, 2)],
  clown: () => [S(W, -21, 8, 0, 4, 21, 8, 15, 24, 0, 28, -15, 24), S(RED, -15, 11, 0, 15, 15, 11, 9, 21, -9, 21), E(RED, 0, 0, 7)],
};
const F = (id: string, name: string, cost: number | undefined, eye: keyof typeof eyes, mouth: keyof typeof mouths): Drawn => ({ id, name, cost, marks: () => [...eyes[eye](), ...mouths[mouth]()] });
export const FACES: Drawn[] = [
  F('larry', 'Larry', 0, 'round', 'grin'), F('wow', 'Wow', 40, 'wide', 'yell'), F('meh', 'Meh', 80, 'dots', 'flat'), F('bleh', 'Bleh', 120, 'dizzy', 'tongue'), F('cool', 'Cool', 180, 'shades', 'smile'), F('mad', 'Boss', 240, 'mad', 'teeth'), F('dad', 'Dad', 320, 'happy', 'tash'), F('out', 'Out Cold', 400, 'cross', 'tongue'),
  F('rich', 'Rich', undefined, 'cash', 'grin'), F('one', 'Uno', undefined, 'one', 'smile'), F('star', 'Famous', undefined, 'stars', 'grin'), F('love', 'In Love', undefined, 'hearts', 'kiss'), F('vamp', 'Vlad', undefined, 'sleepy', 'fang'), F('bub', 'Bubba', undefined, 'wink', 'tooth'), F('diva', 'Diva', undefined, 'lash', 'kiss'), F('clown', 'Honk', undefined, 'round', 'clown'),
];

// A hat sits with its lower edge on 0, 0 and is about 60 wide.
const H = (id: string, name: string, cost: number | undefined, marks: () => Mark[]): Drawn => ({ id, name, cost, marks });
export const HATS: Drawn[] = [
  H('none', 'Hair', 0, () => [l(INK, 5, -12, 0, -18, -14, -28, -20), l(INK, 5, -4, -2, -5, -18, -11, -29), l(INK, 5, 4, -2, 6, -18, 13, -29), l(INK, 5, 12, 0, 18, -14, 28, -20)]),
  H('cap', 'Cap', 50, () => [S('#00B2FF', -26, 0, -24, -20, 0, -31, 24, -20, 26, 0), P('#FFCC00', 8, -6, 44, -5, 44, 3, 8, 3), E('#FFCC00', 0, -31, 4)]),
  H('party', 'Party', 90, () => [P('#FF6FA8', -22, 0, 0, -52, 22, 0), k('#FFCC00', 5, -14, -14, 12, -20), k('#FFCC00', 5, -9, -28, 7, -34), P(W, ...star(0, -54, 11, 5))]),
  H('cone', 'Cone', 130, () => [P('#FF7A1A', -18, -2, -5, -48, 5, -48, 18, -2), p(W, -13, -20, 13, -20, 10, -31, -10, -31), R('#FF7A1A', -30, -7, 60, 10, 4)]),
  H('cook', 'Chef', 180, () => [S(W, -26, -18, -34, -36, -18, -50, 0, -56, 18, -50, 34, -36, 26, -18), R(W, -25, -18, 50, 20, 4)]),
  H('cowboy', 'Cowboy', 250, () => [S('#B5652B', -20, -4, -17, -34, -4, -28, 4, -28, 17, -34, 20, -4), S('#B5652B', -46, -12, -20, -3, 20, -3, 46, -12, 26, 6, -26, 6), k('#FFCC00', 5, -18, -9, 18, -9)]),
  H('top', 'Fancy', 320, () => [R('#3A3560', -21, -48, 42, 48, 4), p(RED, -19, -16, 19, -16, 19, -8, -19, -8), R('#3A3560', -37, -6, 74, 9, 4)]),
  H('duck', 'Duck', 400, () => [S('#FFCC00', -30, -8, -36, -26, -14, -22, 0, -18, 4, -44, 20, -48, 30, -36, 26, -20, 28, -4, 0, 2), P('#FF7A1A', 28, -40, 44, -34, 28, -30), e(INK, 20, -38, 3)]),
  H('crown', 'King', undefined, () => [P('#FFCC00', -27, 0, -31, -34, -13, -19, 0, -42, 13, -19, 31, -34, 27, 0), E(RED, 0, -11, 5), E('#00B2FF', -16, -9, 4), E('#7ED957', 16, -9, 4)]),
  H('viking', 'Viking', undefined, () => [S(W, -24, -12, -42, -18, -44, -42, -34, -28, -20, -24), S(W, 24, -12, 42, -18, 44, -42, 34, -28, 20, -24), S('#A9B4C8', -27, 0, -24, -24, 0, -33, 24, -24, 27, 0), k('#FFCC00', 6, -24, -4, 24, -4)]),
  H('prop', 'Propeller', undefined, () => [S(RED, -26, 0, -23, -20, 0, -29, 23, -20, 26, 0), s('#FFCC00', -9, -1, -8, -21, 0, -26, 8, -21, 9, -1), k(INK, 5, 0, -29, 0, -38), E('#00B2FF', -16, -40, 16, 5), E('#7ED957', 16, -40, 16, 5)]),
  H('wizard', 'Wizard', undefined, () => [P('#8A3FFC', -24, -4, -6, -46, 18, -62, 8, -40, 24, -4), S('#8A3FFC', -42, -4, 0, -9, 42, -4, 0, 8), p('#FFCC00', ...star(-2, -24, 9, 4)), p('#FFCC00', ...star(8, -44, 5, 2))]),
  H('cactus', 'Cactus', undefined, () => [l(INK, 17, -8, -28, -24, -30, -25, -44), l('#4CBB5A', 9, -8, -28, -24, -30, -25, -44), l(INK, 17, 8, -18, 25, -20, 26, -36), l('#4CBB5A', 9, 8, -18, 25, -20, 26, -36), R('#4CBB5A', -12, -56, 24, 58, 12), P('#FF6FA8', ...star(0, -58, 11, 5))]),
  H('burger', 'Burger', undefined, () => [S('#F2A33A', -34, -26, -24, -46, 0, -52, 24, -46, 34, -26), R(RED, -33, -26, 66, 8, 4), S('#7ED957', -37, -18, 0, -22, 37, -18, 28, -9, 0, -13, -28, -9), R('#7A3E1D', -33, -13, 66, 9, 4), R('#F2A33A', -31, -6, 62, 10, 5), e(W, -10, -42, 2.4), e(W, 6, -45, 2.4), e(W, 16, -38, 2.4)]),
  H('fro', 'Big Hair', undefined, () => [S('#FF7A1A', -26, 2, -42, -14, -38, -40, -18, -58, 12, -60, 36, -44, 42, -18, 26, 2, 0, -8), l(INK, 3, -18, -34, -10, -42, -4, -34), l(INK, 3, 8, -38, 16, -44, 22, -34)]),
  H('ufo', 'Saucer', undefined, () => [S('#9BF0FF', -18, -24, -14, -44, 0, -50, 14, -44, 18, -24), e('#4CBB5A', 0, -32, 8, 9), e(INK, -3, -34, 2, 3), e(INK, 3, -34, 2, 3), S('#B9A7FF', -44, -16, -18, -26, 18, -26, 44, -16, 18, -6, -18, -6), e('#FFCC00', -24, -15, 4), e(RED, 0, -13, 4), e('#7ED957', 24, -15, 4), p('rgba(255,240,140,1)', -14, -4, 14, -4, 20, 3, -20, 3)]),
];

const TU = (id: string, name: string, cost: number | undefined, ...bands: string[]): Tube => ({ id, name, cost, bands });
/** The colors run up the tube and start over. */
export const TUBES: Tube[] = [
  TU('red', 'Red', 0, '#FF3B30'), TU('sun', 'Sunny', 40, '#FFCC00'), TU('mint', 'Mint', 80, '#2EE6A8'), TU('pole', 'Barber', 140, '#FF3B30', '#FFFFFF'), TU('bee', 'Bee', 200, '#FFCC00', '#3A3560'), TU('grape', 'Grape', 260, '#8A3FFC', '#C08BFF'), TU('sock', 'Tube Sock', 330, '#FFFFFF', '#FFFFFF', '#FF3B30', '#00B2FF'), TU('flag', 'Fourth', 400, '#FF3B30', '#FFFFFF', '#2F6BFF'),
  TU('bow', 'Rainbow', undefined, '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', '#00B2FF', '#8A3FFC'), TU('melon', 'Melon', undefined, '#4CBB5A', '#D8FFB0', '#FF4F6D', '#FF4F6D'), TU('pop', 'Soda Pop', undefined, '#FF6FA8', '#00D2FF'), TU('candy', 'Candy Corn', undefined, '#FFCC00', '#FF7A1A', '#FFFFFF'), TU('coral', 'Snake', undefined, '#FF3B30', '#3A3560', '#FFCC00', '#3A3560'), TU('ice', 'Icy', undefined, '#CFF6FF', '#7FE3FF', '#2BB8FF'), TU('neon', 'Neon', undefined, '#39FF7A', '#FF2FD0'), TU('gold', 'Trophy', undefined, '#FFD84D', '#FFB300'),
];
const LISTS: Record<Slot, PartOf[]> = { face: FACES, hat: HATS, tube: TUBES };
export const partOf = (slot: Slot, id: string): PartOf => LISTS[slot].find((x) => x.id === id) ?? LISTS[slot][0];
export const faceOf = (id: string) => partOf('face', id) as Drawn;
export const hatOf = (id: string) => partOf('hat', id) as Drawn;
export const tubeOf = (id: string) => partOf('tube', id) as Tube;
