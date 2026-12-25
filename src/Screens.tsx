import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { isEmpty } from './dance';
import { GOODS, hasGood, SITE } from './goods';
import { FACES, HATS, TUBES, type PartOf, type Slot } from './parts';
import { R, r } from './pen';
import { PLACE } from './places';
import { BEATS, hasLot, hasPart, LOTS, type Save } from './save';
import { Art, BLUE, Btn, Burst, Bust, Dot, Fat, Icon, INK, LIME, Pop, RED, Sway, T, WHITE, YELL } from './ui';
import type { Till } from './useTill';

/** Every page is a painted board with a striped awning on top. */
export function Page({ title, color, top, bottom, right, onClose, children }: { title: string; color: string; top: number; bottom: number; right?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color, paddingBottom: bottom + 12 }]}>
      <View style={{ paddingTop: top + 8, height: top + 66, backgroundColor: RED, flexDirection: 'row', paddingHorizontal: 12, justifyContent: 'space-between' }}><Dot is="back" label="Back" onPress={onClose} /><View style={{ flex: 1, alignItems: 'center' }}><Fat size={27}>{title}</Fat></View><View style={{ minWidth: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>{right}</View></View>
      <View style={{ flexDirection: 'row', borderTopWidth: 4, borderColor: INK, marginBottom: 10 }}>{Array.from({ length: 11 }, (_, i) => <View key={i} style={{ flex: 1, height: 20, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, borderWidth: 3, borderTopWidth: 0, borderColor: INK, backgroundColor: i % 2 ? WHITE : YELL }} />)}</View>
      <View style={{ flex: 1, paddingHorizontal: 12 }}>{children}</View>
    </View>
  );
}
const TABS: [Slot, string, PartOf[]][] = [['face', 'Faces', FACES], ['hat', 'Hats', HATS], ['tube', 'Tubes', TUBES]];
export function Closet({ save, width, onWear, onShop, onPoor }: { save: Save; width: number; onWear: (slot: Slot, id: string) => void; onShop: () => void; onPoor: () => void }) {
  const [tab, setTab] = useState(0), [slot, , list] = TABS[tab], cell = (width - 24 - 24) / 4, tall = useWindowDimensions().height > 740;
  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, minHeight: 90, alignItems: 'center', justifyContent: 'center' }}><Sway by={6} ms={620}><Bust face={save.face} hat={save.hat} tube={save.tube} size={tall ? 210 : 124} /></Sway></View>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14, paddingRight: 6 }}>{TABS.map(([id, name], i) => <Btn key={id} label={name} h={42} size={16} color={tab === i ? YELL : WHITE} style={{ flex: 1 }} onPress={() => setTab(i)} />)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((x) => {
          const mine = hasPart(save, slot, x.id), on = save[slot] === x.id, pack = !mine && x.cost === undefined, poor = !mine && !pack && save.coins < x.cost!;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.name}${mine ? (on ? ', on' : '') : pack ? ', in the shop' : `, ${x.cost} coins`}`} onPress={() => (pack ? onShop() : poor ? onPoor() : onWear(slot, x.id))} style={{ width: cell, height: cell * (tall ? 1.12 : 1.02), borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: on ? YELL : mine ? WHITE : '#CDEBFA', alignItems: 'center', justifyContent: 'space-evenly' }}>
              <Bust face={slot === 'face' ? x.id : 'larry'} hat={slot === 'hat' ? x.id : 'none'} tube={slot === 'tube' ? x.id : slot === 'face' ? 'red' : save.tube} size={cell * 0.62} />
              {mine || pack ? <T size={10} style={{ paddingHorizontal: 2 }}>{x.name}</T> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Icon is="coin" size={14} /><T size={12} color={poor ? '#5B6478' : INK}>{x.cost}</T></View>}
              {pack && <View style={{ position: 'absolute', right: 1, top: 1 }}><Icon is="lock" size={20} /></View>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
const Scene = ({ n, w, h, flat }: { n: number; w: number; h: number; flat?: boolean }) => {
  const p = PLACE[n], size = Math.max(w, h);
  return <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, backgroundColor: p.sky, overflow: 'hidden', opacity: flat ? 0.55 : 1 }}><View style={{ position: 'absolute', left: (w - size) / 2, bottom: 0 }}><Art box={[-200, -340, 400]} size={size} marks={[...p.back, r(p.ground, -900, 0, 1800, 200, 0), R(p.ground, -900, 0, 1800, 300, 0)]} /></View></View>;
};
export function Places({ save, width, height, onPick, onShop }: { save: Save; width: number; height: number; onPick: (i: number) => void; onShop: () => void }) {
  const w = (width - 24 - 12) / 2, h = Math.min(170, (height - 36) / 4);
  return (
    <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignContent: 'space-evenly' }}>
      {LOTS.map((x, i) => {
        const mine = hasLot(save, i), pack = x.at === undefined, on = save.place === i, best = save.best[i];
        return (
          <Pressable key={x.name} disabled={!mine && !pack} accessibilityRole="button" accessibilityLabel={`${x.name}${mine ? (on ? ', here now' : '') : pack ? ', in the shop' : `, after ${x.at! - save.job} more jobs`}`} onPress={() => (mine ? onPick(i) : onShop())} style={{ width: w, height: h, borderRadius: 8, borderWidth: on ? 6 : 4, borderColor: on ? RED : INK, overflow: 'hidden', justifyContent: 'flex-end' }}>
            <Scene n={i} w={w} h={h} flat={!mine} />
            <View style={{ backgroundColor: on ? YELL : WHITE, borderTopWidth: 4, borderColor: INK, paddingHorizontal: 6, paddingVertical: 3 }}><T size={13}>{x.name}</T><T size={11} color="#46506B">{mine ? (best ? `Best ${best.toLocaleString('en-US')}` : 'Not tried yet') : pack ? 'Road Trip' : `${x.at! - save.job} more jobs`}</T></View>
            {!mine && <View style={{ position: 'absolute', right: 4, top: 4 }}><Icon is="lock" size={26} /></View>}
          </Pressable>
        );
      })}
    </View>
  );
}
/** Twelve tapes; an empty one starts a new dance. */
export function Dances({ save, width, onOpen }: { save: Save; width: number; onOpen: (i: number) => void }) {
  const w = (width - 24 - 20) / 3, made = save.dances.filter(Boolean).length;
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      <T size={15} lines={2}>{made ? 'Tap a tape to watch or change it' : 'Move Larry by hand. He remembers every move and dances it back.'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {save.dances.map((d, i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={d ? `Dance ${i + 1}, ${BEATS[d.beat]}` : `New dance ${i + 1}`} onPress={() => onOpen(i)} style={{ width: w, height: w * 0.98, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: d ? [RED, YELL, BLUE, LIME][i % 4] : '#E8D9FF', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            {d && !isEmpty(d) ? <><Sway by={9} ms={300 + (i % 4) * 60}><Bust face={save.face} hat={save.hat} tube={save.tube} size={w * 0.6} /></Sway><T size={12}>{BEATS[d.beat]}</T></> : <><Icon is="plus" size={w * 0.34} /><T size={12}>{made || i ? 'Empty' : 'Start here'}</T></>}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const PICS: Record<string, ReactNode> = {
  whole_lot: <Bust face="larry" hat="none" tube="red" size={88} />, road_trip: <Icon is="places" size={66} />, larrys_closet: <Icon is="closet" size={74} />, beat_box: <Icon is="dance" size={66} />,
};
export function Shop({ save, till }: { save: Save; till: Till }) {
  useEffect(() => { till.look(); }, []);
  const off = till.off(GOODS[0], GOODS.slice(1).filter((g) => !hasGood(save, g)));
  const links: [string, () => void][] = [[till.busy === 'restore' ? 'Restoring...' : 'Restore purchases', till.bringBack], ['Privacy', () => { Linking.openURL(`${SITE}privacy.html`).catch(() => {}); }], ['Support', () => { Linking.openURL(SITE).catch(() => {}); }]];
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      {GOODS.map((g, i) => (
        <Pop key={g.sku} wait={i * 60}><View style={{ flexDirection: 'row', alignItems: 'center', height: 110, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: [YELL, WHITE, '#FFD2CE', '#D5F5C6'][i], padding: 7, gap: 8 }}>
          <View style={{ width: 88, alignItems: 'center' }}>{PICS[g.sku]}</View>
          <View style={{ flex: 1 }}><T size={18}>{g.name}</T><T size={11} style={{ marginBottom: 5 }}>{g.line}</T>
            {hasGood(save, g) ? <T size={15} color="#17692F" style={{ marginTop: 6 }}>Yours forever</T> : <Btn label={till.busy === g.sku ? '...' : till.price(g.sku, g.usd)} color={RED} text={WHITE} size={18} h={38} style={{ marginRight: 8 }} off={!!till.busy} onPress={() => till.pay(g.sku)} />}
          </View>
          {i === 0 && off > 0 && !hasGood(save, g) && <View style={{ position: 'absolute', left: -8, top: -14, transform: [{ rotate: '-14deg' }] }}><Burst size={64}><T size={9} color={WHITE}>SAVE</T><T size={14} color={WHITE}>{`${off}%`}</T></Burst></View>}
        </View></Pop>
      ))}
      <T size={12}>One payment. No ads, no subscription.</T>
      {till.note ? <Pressable accessibilityRole="button" onPress={till.hush} hitSlop={8} style={s.links}><T size={13} color="#A01810" lines={2}>{till.note}</T></Pressable>
        : <View style={s.links}>{links.map(([name, go]) => <Pressable key={name} accessibilityRole="link" accessibilityLabel={name} onPress={go} hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}><T size={12} style={{ textDecorationLine: 'underline' }}>{name}</T></Pressable>)}</View>}
    </View>
  );
}
const s = StyleSheet.create({ links: { height: 36, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 18 } });
