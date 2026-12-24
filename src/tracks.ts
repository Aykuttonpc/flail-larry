/** Music and effects; all of them come out of scripts/sounds.py. */
export const MUSIC: number = require('../assets/sounds/music.wav');
/** One tune of exactly eight seconds for each beat in save.ts, in the same order. */
export const TUNES: number[] = [require('../assets/sounds/disco.wav'), require('../assets/sounds/polka.wav'), require('../assets/sounds/surf.wav'), require('../assets/sounds/trap.wav'), require('../assets/sounds/mambo.wav'), require('../assets/sounds/metal.wav'), require('../assets/sounds/hoedown.wav'), require('../assets/sounds/robot.wav')];
export const LADDER: number[] = [require('../assets/sounds/note1.m4a'), require('../assets/sounds/note2.m4a'), require('../assets/sounds/note3.m4a'), require('../assets/sounds/note4.m4a'), require('../assets/sounds/note5.m4a'), require('../assets/sounds/note6.m4a'), require('../assets/sounds/note7.m4a'), require('../assets/sounds/note8.m4a')];
export const EFFECTS = {
  tap: [require('../assets/sounds/tap.m4a')],
  grab: [require('../assets/sounds/grab1.m4a'), require('../assets/sounds/grab2.m4a')],
  whoosh: [require('../assets/sounds/whoosh1.m4a'), require('../assets/sounds/whoosh2.m4a')],
  hat: [require('../assets/sounds/smack1.m4a'), require('../assets/sounds/smack2.m4a'), require('../assets/sounds/smack3.m4a')],
  sign: [require('../assets/sounds/sign.m4a')],
  balloon: [require('../assets/sounds/pop.m4a')],
  bird: [require('../assets/sounds/bird.m4a')],
  boss: [require('../assets/sounds/boss.m4a')],
  granny: [require('../assets/sounds/granny.m4a')],
  fling: [require('../assets/sounds/fling.m4a')],
  sale: [require('../assets/sounds/sale.m4a')],
  go: [require('../assets/sounds/go.m4a')],
  win: [require('../assets/sounds/win.m4a')],
  done: [require('../assets/sounds/done.m4a')],
  coins: [require('../assets/sounds/coins.m4a')],
  buy: [require('../assets/sounds/buy.m4a')],
  wrong: [require('../assets/sounds/wrong.m4a')],
  tick: [require('../assets/sounds/tick.m4a')],
} satisfies Record<string, number[]>;
export type Effect = keyof typeof EFFECTS;
