import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badges, Count, Near, Order, Stamp } from './src/Badges';
import { noted, prizeOf } from './src/badges';
import { claim, stepOf, type Badge } from './src/climb';
import { emptyLane, holdsAt, isEmpty, LOOP, newDance, write } from './src/dance';
import { dayOf, visit } from './src/days';
import { buzz, NATIVE } from './src/feel';
import { freeTry } from './src/deal';
import { GOODS, grant, hasGood, lend, untried } from './src/goods';
import { useKeep } from './src/keep';
import { grab, move, newLarry, PARTS, tip, type Hold, type Part } from './src/larry';
import { askNudges, setNudges } from './src/remind';
import { life, LONG, newSale, STARS, step, type Sale } from './src/sale';
import { BEATS, hasBeat, hasLot, jobOf, LOTS, newSave, plan, readSave, sold, wear, type Dance, type Paid, type Save } from './src/save';
import { newScene } from './src/scene';
import { Closet, Dances, Page, Places, Shop } from './src/Screens';
import { play, playStep, setTune, tuneAt } from './src/sound';
import { Offer } from './src/Offer';
import { StageView } from './src/stage';
import { TUNES } from './src/tracks';
import { Bits, BLUE, Btn, Burst, Dot, Fat, Float, Icon, INK, LIME, Pop, RED, Sway, T, Tag, WHITE, YELL, FONT } from './src/ui';
import { useTill } from './src/useTill';
import { brag, More, ShareMark } from './src/More';
import { goodMoment } from './src/review';

type Phase = 'load' | 'home' | 'sale' | 'end' | 'dances' | 'dance' | 'closet' | 'places' | 'badges' | 'shop';
type Word = { id: number; text: string; x: number; y: number; size: number; color: string };
const FONTS: Record<string, number> = Platform.OS === 'web' ? { Bungee_400Regular: require('@expo-google-fonts/bungee/400Regular/Bungee_400Regular.ttf') } : {};
const n0 = (n: number) => n.toLocaleString('en-US');
const YAY = ['SLAP!', 'WHAP!', 'BONK!', 'FWAP!'];

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Game /></SafeAreaProvider>;
}
function Game() {
  const [font] = useFonts(FONTS), win = useWindowDimensions(), edge = useSafeAreaInsets(), width = Math.min(win.width, 480), height = win.height, left = (win.width - width) / 2, top = edge.top, bottom = edge.bottom;
  const [phase, setPhase] = useState<Phase>('load'), at = useRef<Phase>('load'), from = useRef<Phase[]>([]), [, tick] = useState(0);
  const [words, setWords] = useState<Word[]>([]), [paid, setPaid] = useState<(Paid & { gift: number; points: number; most: number; job: string; got: number; need: number }) | null>(null), [won, setWon] = useState('');
  const [slot, setSlot] = useState(0), [show, setShow] = useState(false), showing = useRef(false), dance = useRef<Dance | null>(null), clock = useRef(0), owned = useRef(0);
  const scene = useMemo(newScene, []), larry = useMemo(newLarry, []), sale = useRef<Sale | null>(null), fingers = useRef(new Map<number, Hold>()).current;
  const freeze = useRef(0), ids = useRef(0), roll = useRef(new Animated.Value(0)).current, busy = useRef(false), paint = useRef(0), row = useRef(0), hint = useRef(new Animated.ValueXY({ x: -200, y: -200 })).current;
  const { save, now, keep, sure, ready, sound, flipSound } = useKeep<Save>(newSave, readSave, () => go('home'));
  const till = useTill(ready, async (sku, asked) => {
    const next = grant(now.current, sku);
    if (next !== now.current) keep(asked ? lend(next, sku) : next);
    await sure();
    if (asked) { play('buy'); buzz('good'); setWon(GOODS.find((g) => g.sku === sku)?.name ?? ''); }
  });
  const lent = useRef<string | null>(null);
  const go = (p: Phase) => { at.current = p; if (p === 'home') lent.current = null; fingers.clear(); setPhase(p); };
  const redraw = () => tick((n) => n + 1);
  const say = (text: string, x: number, y: number, size = 24, color = WHITE) => { const id = ++ids.current; setWords((w) => [...w.slice(-5), { id, text, x, y, size, color }]); setTimeout(() => setWords((w) => w.filter((v) => v.id !== id)), 850); };

  const d = dance.current;
  const ground = phase === 'end' ? height - bottom - (paid?.opened && paid.opened > 0 ? 402 : 380) : phase === 'sale' ? height - bottom - Math.max(64, (height - top - bottom - 600) * 0.45) : phase === 'dance' ? height - bottom - (show ? 70 : 214) : height - bottom - (save.plays ? 315 : 252);
  const roof = phase === 'end' ? 16 : phase === 'sale' ? 118 : phase === 'dance' ? (show ? 30 : 66) : 138;
  const k = width / 400, room = (ground - top - roof) / k, scale = phase === 'sale' ? Math.min(1, room / 345) : Math.min(phase === 'dance' && show ? 1.2 : 1, room / 318);
  const shown = lent.current && (phase === 'sale' || phase === 'end') ? lend(save, lent.current) : save;
  if (ready) { scene.size(width, height, ground, scale, phase === 'load'); scene.build(phase === 'dance' && d ? d.place : shown.place); scene.dress(shown.face, shown.hat, shown.tube); }

  /** Striped awnings pull shut across the screen and open again. */
  const cut = (run: () => void) => {
    if (busy.current) return;
    busy.current = true; play('whoosh', 0.7);
    const to = (toValue: number, easing: (n: number) => number) => Animated.timing(roll, { toValue, duration: 190, easing, useNativeDriver: NATIVE });
    to(1, Easing.out(Easing.quad)).start(() => { run(); requestAnimationFrame(() => { busy.current = false; to(2, Easing.in(Easing.quad)).start(({ finished }) => { if (finished) roll.setValue(0); }); }); });
  };
  const open = (p: Phase) => { if (busy.current) return; play('tap'); from.current.push(at.current); cut(() => go(p)); };
  const close = () => {
    if (busy.current) return;
    play('tap');
    const was = at.current, played = was === 'sale' || was === 'end';
    if (was === 'dance') stopDance();
    const to = played ? 'home' : from.current.pop() ?? 'home';
    cut(() => { if (played) { sale.current = null; scene.clear(); } if (was === 'dance') { dance.current = null; setTune(); } go(to); });
  };
  const begin = (sku: string | null) => { if (sku) keep({ ...now.current, tried: [...now.current.tried, sku] }); lent.current = sku; scene.clear(); sale.current = newSale(now.current.plays === 0); row.current = 0; from.current = []; setPaid(null); go('sale'); play('go'); };
  const start = () => { play('tap'); cut(() => begin(null)); };
  const tryOut = (sku: string) => { play('win'); cut(() => begin(sku)); };
  const take = (b: Badge<Save>) => { const was = now.current, s = claim(was, b); if (s === was) { play('wrong', 0.5); return; } keep({ ...s, coins: s.coins + prizeOf(stepOf(was, b).tier) }); play('buy'); buzz('good'); };

  const finish = (r: Sale) => {
    const s = now.current, job = jobOf(s), place = lent.current ? lend(s, lent.current).place : s.place, out = sold({ ...s, place }, r, new Date()), extra = noted({ ...out.save, place: s.place }, r, new Date());
    fingers.clear(); freeze.current = 0; keep(extra.save); setPaid({ ...out.paid, gift: extra.gift, points: r.points, most: r.most, job: job.text, got: Math.min(job.need, job.of(r)), need: job.need });
    at.current = 'end'; setPhase('end'); play(out.paid.done || out.paid.best || out.paid.stars ? 'win' : 'sale'); buzz('good'); scene.cheer(24);
    if (out.paid.done) setTimeout(() => play('done'), 700);
    setTimeout(() => play('coins'), 380);
    if (out.paid.done || out.paid.stars) goodMoment(() => at.current === 'end' && sale.current === r);
  };

  // --- Dancing: the fingers are written down while the tune goes round, and played back when they are gone.
  const tape = (n: number) => {
    const s = now.current, old = s.dances[n];
    dance.current = old ? { ...old, lanes: old.lanes.map((x) => [...x]) as Dance['lanes'] } : newDance(0, s.place);
    owned.current = dance.current.beat; clock.current = 0; showing.current = false; setShow(false); setSlot(n); scene.clear(); setTune(TUNES[dance.current.beat]); go('dance');
  };
  const storeDance = () => { const x = dance.current; if (!x) return; const dances = [...now.current.dances]; dances[slot] = isEmpty(x) ? null : { ...x, beat: hasBeat(now.current, x.beat) ? x.beat : owned.current, lanes: x.lanes.map((v) => [...v]) as Dance['lanes'] }; keep({ ...now.current, dances }); };
  const stopDance = () => { showing.current = false; setShow(false); storeDance(); };
  const turnBeat = (by: number) => { const x = dance.current; if (!x) return; play('tap'); x.beat = (x.beat + by + BEATS.length) % BEATS.length; if (hasBeat(now.current, x.beat)) { owned.current = x.beat; storeDance(); } clock.current = 0; setTune(TUNES[x.beat]); redraw(); };
  const turnPlace = () => { const x = dance.current; if (!x) return; play('tap'); do x.place = (x.place + 1) % LOTS.length; while (!hasLot(now.current, x.place)); storeDance(); redraw(); };
  const wipe = (n: number) => { const x = dance.current; if (!x || !x.lanes[n].length) return; play('whoosh'); x.lanes[n] = []; storeDance(); redraw(); };
  const setShowing = (on: boolean) => { play('tap'); showing.current = on; fingers.clear(); setShow(on); if (on && dance.current) { clock.current = 0; setTune(TUNES[dance.current.beat]); } };

  const frame = (dt: number) => {
    const p = at.current, r = sale.current;
    if (freeze.current > 0) { freeze.current -= dt; scene.frame(0, larry, p === 'sale' ? r?.targets ?? null : null); return; }
    const holds = [...fingers.values()], x = dance.current;
    if (p === 'dance' && x) {
      const was = clock.current, real = tuneAt();
      clock.current += dt;
      if (real !== null) { let off = (real % LOOP) - (clock.current % LOOP); if (off > LOOP / 2) off -= LOOP; if (off < -LOOP / 2) off += LOOP; clock.current = Math.max(0, clock.current + (Math.abs(off) > 0.35 ? off : off * 0.05)); }
      for (const h of holds) { const n = PARTS.indexOf(h.part); if (!x.lanes[n].length) x.lanes[n] = emptyLane(); write(x.lanes[n], clock.current, h); }
      const mine = new Set(holds.map((h) => h.part));
      holds.push(...holdsAt(x, clock.current).filter((h) => !mine.has(h.part)));
      if (showing.current && Math.floor(clock.current / LOOP) > Math.floor(was / LOOP)) scene.cheer(14);
    }
    move(larry, dt, holds, true);
    if (p === 'sale' && r) {
      for (const q of PARTS) r.held[q] = holds.some((h) => h.part === q);
      const before = Math.ceil(LONG - r.t);
      for (const h of step(r, larry, dt, Math.random)) {
        if (h.is === 'end') { finish(r); break; }
        const w = scene.where(h.target.x, h.target.y);
        if (h.is === 'oops') { scene.oops(h.target); play('granny'); buzz('bad'); say('NOT GRANNY!', width / 2, w.y - 30, 28, '#FFB3AD'); row.current = 0; freeze.current = 0.09; }
        else if (h.is === 'hit') {
          const far = (q: Part) => Math.hypot(tip(larry, q).x - h.target.x, tip(larry, q).y - h.target.y), by = PARTS.reduce((a, b) => (far(b) < far(a) ? b : a));
          scene.hit(h.target, tip(larry, by), h.fling || h.target.kind === 'boss'); play(h.target.kind); playStep(Math.min(7, row.current++), 0.5); buzz(h.fling ? 'heavy' : 'light');
          if (h.fling) { play('fling', 0.7); freeze.current = 0.06; }
          say(h.fling ? `FLING +${h.points}` : h.target.kind === 'hat' && Math.random() < 0.4 ? `${YAY[row.current % 4]} +${h.points}` : `+${h.points}`, w.x, w.y - 24, h.fling ? 27 : 22, h.fling ? YELL : WHITE);
          if (h.up) say(`${r.times}X SALE!`, width / 2, top + 262, 34, YELL);
          redraw();
        } else row.current = 0;
      }
      const after = Math.ceil(LONG - r.t);
      if (at.current === 'sale' && after < before && after <= 5 && after > 0) play('tick');
      // The very first sale shows one finger dragging the head into the hat.
      if (r.first && r.points === 0 && !holds.length && r.targets[0]) {
        const q = Math.min(1, (r.t % 1.4) / 1.1) ** 2, a = tip(larry, 'head'), b = r.targets[0], w = scene.where(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q);
        hint.setValue({ x: w.x - 26, y: w.y - 10 });
      } else if (r.first) hint.setValue({ x: -200, y: -200 });
    }
    scene.frame(dt, larry, p === 'sale' ? r?.targets ?? null : null);
    paint.current += dt;
    if (paint.current > 0.1 && (p === 'sale' || (p === 'dance' && !showing.current))) { paint.current = 0; redraw(); }
  };

  const point = (t: { pageX: number; pageY: number }) => scene.toWorld(t.pageX - left, t.pageY);
  const down = (e: GestureResponderEvent) => {
    const p = at.current;
    if (p === 'dance' && showing.current) { setShowing(false); return; }
    if (p !== 'home' && p !== 'sale' && p !== 'dance' && p !== 'end') return;
    if (p === 'dance' && dance.current && !hasBeat(now.current, dance.current.beat)) return;
    for (const t of e.nativeEvent.changedTouches) {
      const w = point(t), used = new Set([...fingers.values()].map((h) => h.part));
      let part: Part | null = grab(larry, w.x, w.y);
      // A thumb that lands near a hand means the hand.
      if (!part || used.has(part)) { const free = PARTS.filter((q) => !used.has(q)).map((q) => ({ q, far: Math.hypot(tip(larry, q).x - w.x, tip(larry, q).y - w.y) })).sort((a, b) => a.far - b.far)[0]; part = free && free.far < 150 ? free.q : null; }
      if (!part) continue;
      fingers.set(+t.identifier || 0, { part, ...w }); play('grab', 0.7); buzz('light');
    }
  };
  const drag = (e: GestureResponderEvent) => { for (const t of e.nativeEvent.touches) { const h = fingers.get(+t.identifier || 0); if (h) Object.assign(h, point(t)); } };
  const up = (e: GestureResponderEvent) => {
    let any = false;
    for (const t of e.nativeEvent.changedTouches) any = fingers.delete(+t.identifier || 0) || any;
    if (any) { play('whoosh', 0.5); if (at.current === 'dance') { storeDance(); redraw(); } }
  };

  useEffect(() => {
    if (!ready) return;
    const tell = () => { setNudges(plan(now.current, new Date())).catch(() => {}); };
    tell();
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') { fingers.clear(); tell(); } });
    return () => sub.remove();
  }, [ready, save.nudge, save.plays]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (won) { setWon(''); return true; } if (at.current === 'home' || at.current === 'load') return false; if (showing.current) { setShowing(false); return true; } close(); return true; });
    return () => sub.remove();
  });
  if (Platform.OS === 'web') Object.assign((globalThis as any).__larry ??= {}, { now, keep, go, at, sale, larry, scene, dance, clock, tip, life });
  if (!ready || (!font && Platform.OS === 'web')) return <View style={{ flex: 1, backgroundColor: BLUE }} />;

  const box = { top, bottom }, r = sale.current, job = jobOf(save), fresh = visit(save.streak, dayOf(new Date())) !== save.streak, coins = <Tag><Icon is="coin" size={20} /><T size={16}>{n0(save.coins)}</T></Tag>;
  const sec = r ? Math.max(0, Math.ceil(LONG - r.t)) : 0, locked = !!d && !hasBeat(save, d.beat);
  const kept = lent.current, deal = phase !== 'end' ? undefined : GOODS.find((g) => g.sku === (kept && !hasGood(save, g) ? kept : kept ? '' : freeTry(save.plays, untried(save))));
  return (
    <View style={{ flex: 1, backgroundColor: INK, alignItems: 'center' }}>
      <View style={{ width, flex: 1, overflow: 'hidden' }}>
        <StageView stage={scene.stage} onFrame={frame} />
        <View accessibilityLabel="Larry" style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => true} onResponderStart={down} onResponderMove={drag} onResponderEnd={up} onResponderTerminate={() => fingers.clear()} onResponderTerminationRequest={() => false} />
        {phase === 'home' && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingBottom: bottom + 16, paddingHorizontal: 14, justifyContent: 'space-between' }]}>
            <View pointerEvents="box-none">
              <View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flexDirection: 'row', gap: 8 }}><Dot is={sound ? 'sound' : 'mute'} label="Sound" onPress={flipSound} /><More font={{ fontFamily: FONT }} look={{ width: 44, height: 44, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: RED }} onTap={() => play('tap')} /></View>{coins}</View>
              <View pointerEvents="none" style={{ alignItems: 'center', marginTop: -8 }}><Pop tilt={-4}><Fat size={47} color={YELL}>FLAIL</Fat></Pop><Pop tilt={3} wait={90} style={{ marginTop: -20 }}><Fat size={47} color={RED}>LARRY</Fat></Pop></View>
            </View>
            <View pointerEvents="box-none" style={{ gap: 15 }}>
              {save.nudge === 'new' && save.plays > 2 && (
                <Pressable accessibilityRole="button" accessibilityLabel="Remind me about the daily double" onPress={() => { play('tap'); askNudges().then((ok) => keep({ ...now.current, nudge: ok ? 'on' : 'off' })).catch(() => keep({ ...now.current, nudge: 'off' })); }} style={{ position: 'absolute', right: 0, top: -62, width: 50, height: 50, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center' }}><Sway by={9} ms={200}><Icon is="bell" size={30} /></Sway></Pressable>
              )}
              {save.plays > 0 && <Order save={save} day={dayOf(new Date())} />}
              <View style={{ height: 42, borderRadius: 6, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8 }}><View style={{ backgroundColor: LIME, borderRadius: 4, paddingHorizontal: 6 }}><T size={13}>{`JOB ${save.job + 1}`}</T></View><T size={14} style={{ flex: 1, textAlign: 'left' }}>{job.text}</T><T size={14}>{`+${job.pay}`}</T><Icon is="coin" size={20} /></View>
              <Sway by={0.8} ms={380}><Btn label="Start the sale" h={78} color={RED} style={{ marginRight: 6 }} onPress={start}><Fat size={37}>START SALE</Fat></Btn>{fresh && <View pointerEvents="none" style={{ position: 'absolute', right: -8, top: -26, transform: [{ rotate: '12deg' }] }}><Burst size={70} color={YELL}><T size={22}>X2</T><T size={9}>TODAY</T></Burst></View>}</Sway>
              <View style={{ flexDirection: 'row', gap: 12, marginRight: 6 }}>{([['dances', 'dance', 'Dance'], ['closet', 'closet', 'Closet'], ['places', 'places', 'Places'], ['badges', 'badges', 'Badges'], ['shop', 'shop', 'Shop']] as const).map(([p, icon, name], i) => <Btn key={p} label={name} h={64} color={i ? WHITE : YELL} style={{ flex: 1 }} onPress={() => open(p)}><View style={{ alignItems: 'center' }}><Icon is={icon} size={30} /><T size={11}>{name}</T></View>{p === 'badges' && <Count save={save} />}</Btn>)}</View>
            </View>
          </View>
        )}
        {phase === 'sale' && r && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingHorizontal: 12 }]}>
            <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Dot is="back" label="Quit" onPress={close} />
              <Fat size={34}>{n0(r.points)}</Fat>
              <View accessible accessibilityLabel={`${sec} seconds left`} style={{ minWidth: 54, height: 44, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: sec <= 10 ? RED : WHITE, alignItems: 'center', justifyContent: 'center' }}><T size={20} color={sec <= 10 ? WHITE : INK}>{sec}</T></View>
            </View>
            <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, height: 46 }}>
              <Tag h={34} style={{ maxWidth: width - 110 }}>{job.of(r) >= job.need ? <><Icon is="check" size={18} /><T size={12}>JOB DONE</T></> : <T size={12} style={{ flexShrink: 1 }}>{`${job.text}  ${n0(Math.min(job.need, job.of(r)))}/${n0(job.need)}`}</T>}</Tag>
              {r.times > 1 && <Pop key={r.times} tilt={8}><Burst size={62}><T size={22} color={WHITE}>{`${r.times}X`}</T></Burst></Pop>}
            </View>
            {r.points === 0 && r.t < 7 && <Pop tilt={-3} style={{ alignItems: 'center', marginTop: 6 }}><Fat size={r.first ? 24 : 28}>{r.first ? 'DRAG HIM INTO THE HAT' : 'GRAB, PULL, LET GO!'}</Fat></Pop>}
            {r.first && r.points > 0 && r.t < 13 && r.flings === 0 && <Pop tilt={-2} style={{ alignItems: 'center', marginTop: 6 }}><Fat size={22}>LET GO TO FLING HIM</Fat></Pop>}
          </View>
        )}
        {phase === 'sale' && r?.first && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: hint.getTranslateTransform() }}><View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 6, borderColor: INK, backgroundColor: 'rgba(255,255,255,0.75)' }} /></Animated.View>}
        {phase === 'dance' && d && !show && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingBottom: bottom + 16, paddingHorizontal: 12, justifyContent: 'space-between' }]}>
            <View pointerEvents="box-none">
              <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Dot is="back" label="Back" onPress={close} />
                <View accessible accessibilityLabel="Where the tune is" style={{ flex: 1, height: 30, flexDirection: 'row', gap: 3 }}>{Array.from({ length: 16 }, (_, i) => { const on = Math.floor(((clock.current % LOOP) / LOOP) * 16) === i; return <View key={i} style={{ flex: 1, borderRadius: 3, borderWidth: 3, borderColor: INK, backgroundColor: on ? (fingers.size ? RED : YELL) : i % 4 ? '#DCE6F5' : WHITE }} />; })}</View>
                <Dot is="places" label="Change place" onPress={turnPlace} />
              </View>
              {isEmpty(d) && !fingers.size && !locked && <Pop tilt={-3} style={{ alignItems: 'center', marginTop: 8 }}><Fat size={19}>GRAB HIM. HE REPEATS IT.</Fat></Pop>}
            </View>
            <View pointerEvents="box-none" style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Dot is="back" label="Beat before" onPress={() => turnBeat(-1)} size={50} /><View style={{ flex: 1, height: 50, borderRadius: 6, borderWidth: 4, borderColor: INK, backgroundColor: YELL, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}><Icon is={locked ? 'lock' : 'dance'} size={26} /><T size={22}>{BEATS[d.beat]}</T></View><Dot is="next" label="Next beat" onPress={() => turnBeat(1)} size={50} /></View>
              {locked ? <Btn label="Get this beat" h={126} color={BLUE} style={{ marginRight: 6 }} onPress={() => { d.beat = owned.current; storeDance(); setTune(TUNES[d.beat]); open('shop'); }}><View><T size={24}>GET THIS BEAT</T><T size={13}>6 more in the Beat Box</T></View></Btn> : <>
                <View style={{ flexDirection: 'row', gap: 12, marginRight: 6 }}>{PARTS.map((q, n) => { const full = d.lanes[n].some((v) => v < 9999), name = q === 'head' ? 'head' : `${q} hand`; return <Btn key={q} label={full ? `Erase the ${name}` : `The ${name} is empty`} off={!full} h={54} color={full ? LIME : WHITE} style={{ flex: 1 }} onPress={() => wipe(n)}><Icon is={q} size={32} />{full ? <Icon is="bin" size={24} /> : <T size={11}>Empty</T>}</Btn>; })}</View>
                <Btn label="Show time" h={58} color={RED} off={isEmpty(d)} style={{ marginRight: 6 }} onPress={() => setShowing(true)}><Icon is="eye" size={34} /><T size={26} color={WHITE}>SHOW TIME</T></Btn>
              </>}
            </View>
          </View>
        )}
        {words.map((w) => <Float key={w.id} x={Math.max(100, Math.min(width - 100, w.x))} y={w.y}><Fat size={w.size} color={w.color}>{w.text}</Fat></Float>)}
        {phase === 'end' && paid && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end', paddingBottom: bottom + 18, paddingHorizontal: 14 }]}>
            <Pop style={{ width: '100%' }}><View style={{ borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, paddingHorizontal: 12, paddingBottom: 12, marginBottom: 14, gap: 5 }}>
              <View style={{ alignItems: 'center', marginTop: -36, height: 66 }}><Pop tilt={-3} wait={60}><Fat size={paid.best ? 36 : 44} color={YELL}>{paid.best ? 'NEW RECORD!' : 'SOLD OUT!'}</Fat></Pop></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: -4 }}><T size={33}>{n0(paid.points)}</T><View accessible accessibilityLabel={`${paid.stars} of 3 stars`} style={{ flexDirection: 'row' }}>{STARS.map((_, i) => <Pop key={i} wait={300 + i * 130}><Icon is={i < paid.stars ? 'star' : 'nostar'} size={38} /></Pop>)}</View></View>
              <T size={13} style={{ textAlign: 'left' }}>{paid.stars < 3 && STARS[paid.stars] - paid.points < 1500 ? `${n0(STARS[paid.stars] - paid.points)} short of ${paid.stars + 1} star${paid.stars ? 's' : ''}` : !paid.best && (save.best[shown.place] ?? 0) > paid.points ? `${n0(save.best[shown.place] - paid.points)} short of your record` : `Best price: ${paid.most}X`}</T>
              <View style={{ height: 34, borderRadius: 6, borderWidth: 4, borderColor: INK, backgroundColor: '#E6ECF5', overflow: 'hidden', justifyContent: 'center' }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(paid.got / paid.need) * 100}%`, backgroundColor: paid.done ? LIME : YELL }} /><T size={13} style={{ marginHorizontal: 6 }}>{paid.done ? `Job done: ${paid.job}` : `${paid.job}  ${n0(paid.got)}/${n0(paid.need)}`}</T></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Icon is="coin" size={32} /><T size={29} color="#C4210F">{`+${paid.coins}`}</T>{paid.today && <T size={13}>double today</T>}</View>
              <Stamp save={save} day={dayOf(new Date())} gift={paid.gift} />
              {deal ? <Offer good={deal} keep={!!kept} till={till} onTry={() => tryOut(deal.sku)} /> : <Near save={save} onPress={() => open('badges')} />}
              {paid.opened >= 0 && <T size={14} color="#0A6A9C">{`New place: ${LOTS[paid.opened].name}`}</T>}
            </View></Pop>
            <View style={{ flexDirection: 'row', gap: 14, marginRight: 6 }}>
              <Btn label="Home" h={64} color={WHITE} style={{ flex: 1 }} onPress={close}><T size={22}>HOME</T></Btn>
              <Btn label="Share" h={64} color={YELL} style={{ width: 64 }} onPress={() => { play('tap'); brag(`🕺 My Larry flailed for ${n0(paid.points)} points in Flail Larry. Beat that.`); }}><ShareMark /></Btn>
              <Btn label="Again" h={64} color={RED} style={{ flex: 1.6 }} onPress={start}><T size={29} color={WHITE}>AGAIN</T></Btn>
            </View>
          </View>
        )}
        {phase === 'dances' && <Page title="DANCES" color="#B69CFF" {...box} onClose={close}><Dances save={save} width={width} onOpen={(i) => { if (busy.current) return; play('tap'); from.current.push('dances'); cut(() => tape(i)); }} /></Page>}
        {phase === 'badges' && <Page title="BADGES" color="#FF8FB8" right={coins} {...box} onClose={close}><Badges save={save} onTake={take} /></Page>}
        {phase === 'closet' && <Page title="CLOSET" color={BLUE} right={coins} {...box} onClose={close}><Closet save={save} width={width} onShop={() => open('shop')} onPoor={() => { play('wrong', 0.6); buzz('light'); }} onWear={(q, id) => { const had = now.current.coins, next = wear(now.current, q, id); if (!next) return; keep(next); play(next.coins < had ? 'buy' : 'grab'); buzz(next.coins < had ? 'good' : 'light'); }} /></Page>}
        {phase === 'places' && <Page title="PLACES" color={LIME} {...box} onClose={close}><Places save={save} width={width} height={height - top - bottom - 108} onShop={() => open('shop')} onPick={(i) => { keep({ ...now.current, place: i }); close(); }} /></Page>}
        {phase === 'shop' && <Page title="SHOP" color="#8FDCFF" {...box} onClose={close}><Shop save={save} till={till} /></Page>}
        {!!won && <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setWon('')} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(34,34,59,0.72)', alignItems: 'center', justifyContent: 'center' }]}><Bits /><Pop tilt={-3} style={{ width: '88%' }}><View style={{ borderRadius: 8, borderWidth: 5, borderColor: INK, backgroundColor: YELL, padding: 22 }}><T size={28}>{won}</T><T size={17} color="#A01810">is yours forever</T></View></Pop></Pressable>}
        {[0, 1].map((side) => <Animated.View key={side} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, height: height / 2 + 4, top: side ? undefined : -2, bottom: side ? -2 : undefined, flexDirection: 'row', transform: [{ translateY: roll.interpolate({ inputRange: [0, 1, 2], outputRange: side ? [height * 0.6, 0, height * 0.6] : [-height * 0.6, 0, -height * 0.6] }) }] }}>{Array.from({ length: 9 }, (_, i) => <View key={i} style={{ flex: 1, backgroundColor: (i + side) % 2 ? YELL : RED, borderWidth: 3, borderColor: INK, borderBottomLeftRadius: side ? 0 : 18, borderBottomRightRadius: side ? 0 : 18, borderTopLeftRadius: side ? 18 : 0, borderTopRightRadius: side ? 18 : 0 }} />)}</Animated.View>)}
      </View>
    </View>
  );
}
