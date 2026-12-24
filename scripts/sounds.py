"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import SR, Song, clock, edges, effect, glide, hiss, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
LADDER = [67, 69, 72, 74, 76, 79, 81, 84]
SQUARE = (1, 0, .33, 0, .2, 0, .14)


def notes(inst, *list_):
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .006, .04)


def beep(n, length):
    f = 440 * 2 ** ((n - 69) / 12)
    return slide([(0, f), (length, f)], length, SQUARE, 3)


def power(n, length):
    """A guitar chord pushed until it breaks."""
    x = S.string(n, length, .8, 1.2) + S.string(n + 7, length, .8, 1.2) + .7 * S.string(n + 12, length, .7, 1.4)
    return edges(S.filt(np.tanh(7 * x / (np.abs(x).max() + 1e-9)), 110, 4200), .004, .04)


def boom(n, length):
    f = 440 * 2 ** ((n - 69) / 12)
    return np.tanh(1.8 * slide([(0, f * 2.4), (.05, f), (length, f)], length, (1, .3, .1), 2.2))


def bell(n=80):
    f = 440 * 2 ** ((n - 69) / 12)
    return edges((voice(glide([(0, f), (.18, f)], .18), SQUARE) + voice(glide([(0, f * 1.48), (.18, f * 1.48)], .18), SQUARE)) * np.exp(-18 * clock(.18)), .002, .03)


DESK = {"drums": (-20, .05, 40, 9000), "tops": (-29, .06, 900, 9800), "bass": (-19, .02, 38, 2600), "chords": (-25, .1, 250, 5200), "lead": (-20, .16, 250, 7000), "side": (-25, .16, 250, 6500)}


def lot():
    """The game's own tune: a used-car jingle with horns, handclaps and a bass that will not stand still."""
    s = Song(120, 64, swing=.53)
    roots = [43, 43, 48, 43, 43, 40, 45, 38, 48, 48, 43, 43, 45, 45, 38, 38]
    tune = [[(0, 79), (.5, 79), (1, 83), (1.5, 86), (2.5, 83)], [(0, 81), (.5, 79), (1, 76), (2, 79)], [(0, 79), (.5, 79), (1, 84), (1.5, 88), (2.5, 84)], [(0, 86), (1, 83), (1.5, 81), (2, 79)]]
    lift = [[(0, 88), (.75, 88), (1.5, 86), (2.5, 84)], [(0, 88), (1, 91), (2, 88)], [(0, 86), (.75, 86), (1.5, 83), (2.5, 79)], [(0, 83), (1, 86), (2, 83)],
            [(0, 85), (.75, 85), (1.5, 88), (2.5, 85)], [(0, 81), (1, 85), (2, 88)], [(0, 86), (.5, 86), (1, 86), (2, 90), (2.5, 90)], [(0, 93), (.5, 90), (1, 86), (1.5, 90), (2, 93)]]
    for bar, root in enumerate(roots):
        at, major = bar * 4, 3 if root == 40 or (root == 45 and bar < 8) else 4
        for beat, up, vel in ((0, 0, 1), (.5, 12, .7), (1, 0, .8), (1.5, 7, .8), (2, 0, .9), (2.5, 12, .7), (3, 7, .8), (3.5, 10, .7)):
            s.add("bass", S.finger(root + up - (12 if root + up > 52 else 0), .22), at + beat, vel)
        for beat in range(4):
            s.add("drums", S.kick(), at + beat, .9)
            s.add("tops", S.openhat(.16), at + beat + .5, .6, .25)
            s.add("tops", S.shaker(), at + beat + .25, .3, -.3)
        for beat in (1, 3):
            s.add("drums", S.snare(), at + beat, .8)
            s.add("tops", S.clap(), at + beat, .8, .1)
        for beat in (.5, 1.5, 2.25, 3.5):
            s.chord("chords", S.clav, [root + 24, root + 24 + major, root + 31], at + beat, .14, .9, -.3, .004, .3)
        for beat, n in tune[bar % 4] if bar < 8 else lift[bar - 8]:
            s.add("lead", S.horn(n - 12, .3), at + beat, 1, -.15)
            s.add("lead", S.bone(n - 24, .3), at + beat, .7, .2)
            if bar > 3:
                s.add("side", S.glock(n, .4), at + beat, .7, .1)
        if bar % 4 == 1:
            s.add("side", S.plunger(67, .18), at + 3, 1, -.4)
            s.add("side", S.plunger(71, .3), at + 3.5, 1, -.4)
        if bar % 8 == 0:
            s.add("tops", S.crash(1.2), at, .8, -.2)
    return s.mix(DESK, -16)


def disco():
    s = Song(120, 16)
    for bar, root in enumerate((45, 41, 43, 40)):
        at, third = bar * 4, 3 if root in (45, 40) else 4
        for i in range(4):
            s.add("drums", S.kick(), at + i, 1)
            s.add("tops", S.openhat(.2), at + i + .5, .9, .2)
            s.add("tops", S.hat(), at + i + .25, .4, .2)
            s.add("bass", S.finger(root - 12, .2), at + i, 1)
            s.add("bass", S.finger(root, .16), at + i + .5, .9)
            s.add("bass", S.finger(root, .1), at + i + .75, .5)
        for i in (1, 3):
            s.add("tops", S.clap(), at + i, 1)
        for i in (.25, .75, 1.5, 2.25, 2.75, 3.5):
            s.chord("chords", S.clav, [root + 12, root + 12 + third, root + 19], at + i, .1, .9, -.3, .003, .3)
        for i, n in ((0, 76), (1, 81), (1.5, 79), (2, 76), (3, 72 + bar % 2 * 2), (3.5, 74)):
            s.add("lead", S.vibes(n, .7), at + i, 1, .1)
            s.add("side", S.horn(n - 12, .3), at + i, .6, .3)
    return s.mix(DESK, -16)


def polka():
    s = Song(120, 16)
    tune = [[(0, 79), (.5, 76), (1, 72), (1.5, 76), (2, 79), (2.5, 84), (3, 79)], [(0, 77), (.5, 74), (1, 71), (1.5, 74), (2, 77), (3, 74)],
            [(0, 79), (.25, 80), (.5, 81), (1, 79), (1.5, 76), (2, 84), (2.5, 83), (3, 81)], [(0, 79), (.5, 77), (1, 74), (1.5, 71), (2, 72), (3, 84)]]
    for bar, root in enumerate((48, 43, 48, 43)):
        at = bar * 4
        for i in range(4):
            s.add("bass", S.tuba(root - (12 if i % 2 == 0 and root > 43 else 5 if i % 2 else 0), .22), at + i, 1)
            s.add("drums", S.kick(.16, 55, 100), at + i, .8)
            s.add("drums", S.snare(.12), at + i + .5, .7)
            s.chord("chords", S.reed, [60, 64, 67] if root == 48 else [59, 62, 67], at + i + .5, .14, .8, -.2, 0, .4)
        for i, n in tune[bar]:
            s.add("lead", S.reed(n, .24), at + i, 1, .15)
            s.add("lead", S.reed(n - 5 if root == 48 else n - 3, .24), at + i, .5, -.15)
            s.add("side", S.glock(n, .3), at + i, .5)
    return s.mix(DESK, -16)


def surf():
    s = Song(120, 16)
    twang = lambda n, long: S.string(n, long + .3, .95, 2.)
    for bar, root in enumerate((40, 40, 45, 47)):
        at = bar * 4
        for i in range(8):
            s.add("bass", S.finger(root - 0 + (0 if i % 4 < 3 else 7), .2), at + i * .5, .9)
            s.add("tops", S.ride(.4), at + i * .5, .5, .3)
        for i in (0, 1.5, 2):
            s.add("drums", S.kick(), at + i, 1)
        for i in (1, 2.5, 3):
            s.add("drums", S.snare(), at + i, 1)
        for i in range(4):
            s.add("drums", S.drum(50 - i * 2, .2), at + 3 + i * .25, .8 if bar == 3 else .2, .2)
        run = [76, 76, 77, 80, 81, 80, 77, 76] if bar < 2 else [81, 83, 84, 83, 81, 80, 77, 80] if bar == 2 else [83, 81, 80, 77, 76, 74, 71, 68]
        for i, n in enumerate(run):
            for j in (0, .25):
                s.add("lead", twang(n - 12, .2), at + i * .5 + j, 1 - j)
        s.chord("chords", twang, [root + 12, root + 16, root + 19], at + 1, .5, .9, -.4, .02, .3)
        s.chord("chords", twang, [root + 12, root + 16, root + 19], at + 2.5, .5, .9, -.4, .02, .3)
    return s.mix(DESK | {"lead": (-19, .34, 200, 6500)}, -16)


def trap():
    s = Song(120, 16)
    for bar, root in enumerate((36, 36, 32, 31)):
        at = bar * 4
        for i, long in ((0, 1.1), (1.5, .4), (2.75, .8)):
            s.add("bass", boom(root, long), at + i, 1)
            s.add("drums", S.kick(.2, 45, 130), at + i, 1)
        s.add("drums", S.snare(.22, 210), at + 2, 1)
        s.add("tops", S.clap(), at + 2, 1.2)
        rolls = [i * .25 for i in range(12)] + ([3 + i / 6 for i in range(6)] if bar % 2 else [3, 3.25, 3.5, 3.625, 3.75, 3.875])
        for j, i in enumerate(rolls):
            s.add("tops", S.hat(), at + i, .5 + .3 * (j % 4 == 0), .3 - .1 * (j % 5))
        for i, n in ((0, 84), (.5, 87), (1, 91), (1.75, 90), (2.5, 87), (3, 84), (3.5, 83 if bar % 2 else 87)):
            s.add("lead", S.glock(n - 12, .7), at + i, 1, .2)
            s.add("side", S.keys(n - 24, .4), at + i, .7, -.2)
        s.add("side", S.plunger(60, .2), at + 3.5, .8 if bar % 2 else 0, -.4)
    return s.mix(DESK | {"bass": (-17, 0, 28, 1500)}, -16)


def mambo():
    s = Song(120, 16)
    for bar, (root, third) in enumerate(((45, 3), (38, 3), (40, 4), (45, 3))):
        at = bar * 4
        for i, up in ((0, 0), (1.5, 7), (3, 12)):
            s.add("bass", S.finger(root + up - (12 if root + up > 52 else 0), .4), at + i, 1)
        for i in range(8):
            s.add("tops", bell(80), at + i * .5, .9 if i % 2 == 0 else .4, .4)
            s.add("tops", S.shaker(), at + i * .5 + .25, .5, -.4)
        for i, n in ((0, 57), (.5, 57), (1, 62), (1.75, 57), (2.5, 57), (3, 62), (3.5, 62)):
            s.add("drums", S.drum(n, .18), at + i, .9, -.2)
        for i in (0, 2):
            s.add("drums", S.kick(.18), at + i, .7)
        a, b, c = root + 24, root + 24 + third, root + 31
        for i, n in ((0, a), (.5, b), (.75, c), (1.25, a + 12), (1.75, c), (2.25, b), (2.75, c), (3.25, a + 12), (3.75, b)):
            s.add("chords", S.marimba(n, .3), at + i, 1, -.2)
        for i, long in ((0, .2), (.75, .2), (1.5, .4)) if bar % 2 == 0 else ((.5, .2), (1, .2), (1.5, .2), (2, .7)):
            s.chord("lead", S.horn, [a, b, c], at + i, long, 1, .1, 0, .3)
    return s.mix(DESK, -16)


def metal():
    s = Song(120, 16)
    for bar, roots in enumerate(((40, 40, 43, 45), (40, 40, 46, 45), (40, 40, 43, 45), (48, 47, 43, 42))):
        at = bar * 4
        for i, n in enumerate(roots):
            for j in range(4):
                low = 40 if bar < 3 and j else n
                s.add("bass", S.finger(low - 12, .12), at + i + j * .25, 1)
                s.add("drums", S.kick(.12, 55, 150), at + i + j * .25, .9)
                s.add("chords", power(low, .42 if j == 0 else .1), at + i + j * .25, 1 if j == 0 else .55, -.35 if j % 2 else .35)
        for i in (1, 3):
            s.add("drums", S.snare(.24, 180), at + i, 1.5)
        for i in range(4):
            s.add("tops", S.crash(.6), at + i, .7, .3)
        for i, n in enumerate([76, 79, 83, 79, 82, 79, 76, 75, 76, 79, 83, 86, 88, 86, 83, 79] if bar % 2 == 0 else [88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 71]):
            s.add("lead", power(n - 12, .13), at + i * .25, .7, .1)
    return s.mix(DESK | {"chords": (-21, .06, 90, 4500), "lead": (-23, .2, 300, 5000)}, -16)


def hoedown():
    s = Song(120, 16, swing=.54)
    fiddle = [[79, 81, 83, 86, 88, 86, 83, 81], [79, 83, 86, 83, 88, 86, 83, 79], [84, 88, 91, 88, 86, 83, 79, 83], [81, 83, 84, 86, 83, 79, 78, 79]]
    for bar, root in enumerate((43, 43, 48, 38)):
        at = bar * 4
        for i in range(4):
            s.add("bass", S.pizz(root if i % 2 == 0 else root - 5 if root > 43 else root + 7, .5), at + i, 1)
            s.add("drums", S.kick(.16), at + i, .8)
            s.add("drums", S.brush(), at + i + .5, 1)
            s.add("tops", S.clap(), at + i + .5, .5, .3)
        chord = [root + 12, root + 16, root + 19, root + 24]
        for i in range(16):
            s.add("chords", S.uke(chord[(0, 2, 3, 1, 2, 3, 1, 3)[i % 8]] + 12, .3), at + i * .25, 1 if i % 4 == 0 else .6, -.3)
        for i, n in enumerate(fiddle[bar]):
            s.add("lead", S.reed(n, .26), at + i * .5, 1, .2)
            if i % 2 == 0:
                s.add("lead", S.reed(n - 5, .2), at + i * .5, .5, .2)
        s.add("side", S.whistle(91, .3), at + 3.5, .8 if bar == 3 else 0, -.2)
    return s.mix(DESK, -16)


def robot():
    s = Song(120, 16)
    for bar, root in enumerate((38, 38, 34, 36)):
        at = bar * 4
        for i in range(8):
            s.add("bass", S.filt(beep(root + (12 if i % 2 else 0), .2), 40, 1400), at + i * .5, 1)
        for i in range(4):
            s.add("drums", S.kick(.2, 50, 150), at + i, 1)
        for i in (1, 3):
            s.add("drums", layer((0, S.snare(.14), 1), (0, hiss(.12, 1500, 7000, 24), .8)), at + i, 1)
        for i in range(16):
            s.add("side", beep([62, 69, 74, 77, 81, 77, 74, 69][(i + bar) % 8] - (4 if root == 34 and i % 8 in (1, 7) else 0), .1), at + i * .25, .8, .4 if i % 2 else -.4)
            if i % 2:
                s.add("tops", S.hat(), at + i * .25, .7)
        for i, n in ((0, 74), (.75, 74), (1.5, 77), (2, 81), (3, 79), (3.5, 77)) if bar % 2 == 0 else ((0, 74), (.5, 72), (1, 69), (2, 74), (2.25, 74), (2.5, 74)):
            f = 440 * 2 ** ((n - 69) / 12)
            s.add("lead", slide([(0, f * .8), (.05, f), (.32, f)], .34, (1, .7, .6, .5, .4, .3), 1.5), at + i, 1)
        s.add("chords", slide([(0, 300), (.1, 1400), (.2, 500), (.3, 1900)], .3, (1, .3), 2), at + 3.5, .8 if bar % 2 else 0, .3)
    return s.mix(DESK, -16)


def squeak(points, length, seed=0):
    r = 1 + .05 * seed
    return layer((0, slide([(t, f * r) for t, f in points], length, (1, .5, .25), 3), .7), (0, hiss(length, 700, 4200, 14), .5))


def smack(seed):
    return layer((0, S.clap(.12), .9), (0, S.kick(.12, 90 + seed * 12, 170), .8), (.005, hiss(.07, 900, 6500, 38), .8), (.03, slide([(0, 520 + seed * 70), (.12, 1250 + seed * 90)], .13, (1, .3), 6), .3))


def sounds():
    out = {f"note{i + 1}": polish(layer((0, S.vibes(n, .5), .7), (0, S.marimba(n, .3), .9)), .46, .06) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(79, .05), 1), (0, squeak([(0, 700), (.05, 1100)], .06), .4)), .34),
        "grab1": polish(squeak([(0, 500), (.06, 820), (.13, 640)], .14), .36, .02),
        "grab2": polish(squeak([(0, 620), (.05, 460), (.13, 900)], .14, 1), .36, .02),
        "whoosh1": polish(hiss(.2, 300, 2600, 9), .3), "whoosh2": polish(hiss(.24, 220, 1900, 8), .3),
        "smack1": polish(smack(0), .8, .03), "smack2": polish(smack(1), .8, .03), "smack3": polish(smack(2), .8, .03),
        "sign": polish(layer((0, S.kick(.1, 90, 160), .6), (0, slide([(0, 260), (.06, 420), (.12, 270), (.2, 400), (.28, 290), (.38, 360)], .42, (1, .5, .3, .2), 4), .9), (0, bell(76), .5)), .65, .05),
        "pop": polish(layer((0, hiss(.05, 500, 8000, 60), 1), (0, S.kick(.08, 120, 260), .9), (.02, slide([(0, 900), (.1, 2200)], .1, (1,), 9), .3)), .75, .04),
        "bird": polish(layer((0, S.clap(.1), .7), (.02, slide([(0, 900), (.05, 1500), (.12, 800), (.18, 1300), (.3, 500)], .32, (1, .8, .6, .4, .3), 3), .8), (.05, hiss(.2, 1200, 6000, 9), .25)), .6, .04),
        "boss": polish(layer((0, smack(0), 1), *notes(S.plunger, (.06, 58, .16, 1), (.2, 53, .4, 1))), .8, .06),
        "granny": polish(layer((0, S.kick(.2, 60, 120), .6), *notes(S.plunger, (.02, 64, .2, .9), (.22, 63, .2, .9), (.42, 57, .5, 1))), .7, .06),
        "fling": polish(layer((0, S.kick(.24, 40, 130), 1), (0, S.crash(.5), .45), (0, slide([(0, 300), (.3, 1600)], .32, (1, .4), 3), .5)), .85, .06),
        "sale": polish(layer(*notes(S.horn, (0, 67, .1, .8), (.1, 71, .1, .8), (.2, 74, .3, 1), (.2, 79, .3, .9)), (.2, S.clap(), .7), (.2, bell(84), .5)), .7, .1),
        "go": polish(layer((0, hiss(.5, 200, 3000, 3), .5), (0, slide([(0, 120), (.45, 620)], .5, (1, .4), 1), .4), (.42, S.clap(), .8), *notes(S.horn, (.42, 79, .3, .9), (.42, 83, .3, .7))), .65, .08),
        "win": polish(layer(*notes(S.horn, *[(i * .1, n, .12, .8) for i, n in enumerate((67, 71, 74))], (.3, 79, .7, 1), (.3, 83, .7, .7)), (.3, S.tuba(43, .7), .7), (.3, S.crash(1.1), .4), (.3, S.kick(), .8), (.3, S.clap(), .6)), .8, .14),
        "done": polish(layer(*notes(S.glock, *[(i * .06, n, .5, .9) for i, n in enumerate((79, 83, 86, 91, 95))]), (.24, S.clap(), .4)), .6, .14),
        "coins": polish(layer(*[(i * .04, S.shaker(), .7) for i in range(6)], *notes(S.vibes, *[(i * .05, n, .3, .8) for i, n in enumerate((71, 74, 79, 83, 86))])), .5, .1),
        "buy": polish(layer((0, bell(88), .6), (.08, bell(93), .7), *notes(S.keys, *[(.1 + i * .08, n, .25, .85) for i, n in enumerate((74, 79, 83, 86))]), (.34, S.clap(), .5)), .6, .12),
        "wrong": polish(layer(*notes(S.tuba, (0, 41, .1, 1), (.1, 38, .16, 1))), .45),
        "tick": polish(S.block(91, .08), .5, .03),
    }


BEATS = [disco, polka, surf, trap, mambo, metal, hoedown, robot]


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loops stay as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), lot(), RATE)
        for make in BEATS:
            S.write(os.path.join(OUT, make.__name__ + ".wav"), make(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
