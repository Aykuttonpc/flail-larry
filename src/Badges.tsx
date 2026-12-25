import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { BADGES, giftOf, prizeOf, WANTS } from './badges';
import { CARD, closest, gotOn, onCard, stamped, stepOf, waiting, wantOf, type Badge } from './climb';
import type { Save } from './save';
import { Icon, INK, LIME, Pop, RED, Sway, T, WHITE, YELL } from './ui';

const METAL = ['#E6E1F5', '#E79A5B', '#D5DEEA', '#FFD83B'], n0 = (n: number) => n.toLocaleString('en-US');
const PICS: Record<string, ReactNode> = {
  sold: <Icon is="hats" size={30} />, birds: <Icon is="bird" size={30} />, balloons: <Icon is="balloon" size={30} />, signs: <Icon is="sign" size={30} />, bosses: <Icon is="boss" size={30} />,
  flings: <Icon is="dance" size={28} />, top: <Icon is="star" size={30} />, job: <Icon is="check" size={26} />, days: <Icon is="bell" size={28} />,
};
function Bar({ part, text, h = 20, color = YELL }: { part: number; text: string; h?: number; color?: string }) {
  return <View style={{ height: h, borderRadius: 8, borderWidth: 3, borderColor: INK, backgroundColor: '#E6ECF5', overflow: 'hidden', justifyContent: 'center' }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${part * 100}%`, backgroundColor: color }} /><T size={h > 24 ? 13 : 10.5}>{text}</T></View>;
}
export function Badges({ save, onTake }: { save: Save; onTake: (b: Badge<Save>) => void }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      {BADGES.map((b, i) => {
        const n = stepOf(save, b);
        return (
          <Pop key={b.id} wait={i * 30} style={{ flex: 1, maxHeight: 86 }}><Pressable accessibilityRole="button" accessibilityLabel={`${b.name}, ${b.what(n.need)}, ${n.all ? 'finished' : n.ready ? 'collect' : `${n.have} of ${n.need}`}`} onPress={() => onTake(b)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: n.ready ? YELL : WHITE }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 4, borderColor: INK, backgroundColor: METAL[n.tier], alignItems: 'center', justifyContent: 'center' }}>{PICS[b.id]}</View>
            <View style={{ flex: 1, gap: 2 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T size={14} style={{ flexShrink: 1 }}>{b.name}</T>{b.at.map((_, j) => <View key={j} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: INK, backgroundColor: j < n.tier ? METAL[j + 1] : '#FFFFFF' }} />)}</View><Bar part={n.part} text={n.all ? 'All three collected' : n.ready ? b.what(n.need) : `${b.what(n.need)}: ${n0(n.have)}`} color={n.all ? LIME : n.ready ? WHITE : '#8FDCFF'} /></View>
            <View style={{ width: 72, alignItems: 'center' }}>{n.all ? <T size={13}>DONE</T> : n.ready ? <Sway by={4} ms={240}><View style={{ borderRadius: 8, borderWidth: 3, borderColor: INK, backgroundColor: RED, paddingHorizontal: 8, paddingVertical: 4 }}><T size={14} color={WHITE}>{`+${n0(prizeOf(n.tier))}`}</T></View></Sway> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Icon is="coin" size={17} /><T size={13}>{`+${n0(prizeOf(n.tier))}`}</T></View>}</View>
          </Pressable></Pop>
        );
      })}
    </View>
  );
}
/** After a round: a badge to collect, or the one that is nearest. */
export function Near({ save, onPress }: { save: Save; onPress: () => void }) {
  const ready = waiting(save, BADGES), near = closest(save, BADGES);
  if (!ready && !near) return null;
  return <Pressable accessibilityRole="button" accessibilityLabel="Badges" onPress={onPress}>{ready ? <Bar h={30} part={1} text={ready > 1 ? `${ready} badges to collect` : 'A badge to collect'} /> : near && <Bar h={26} part={near.step.part} color="#8FDCFF" text={`${near.badge.name}: ${n0(near.step.have)}/${n0(near.step.need)}`} />}</Pressable>;
}
/** How many badges wait to be collected, on the corner of a button. */
export function Count({ save }: { save: Save }) {
  const n = waiting(save, BADGES);
  return n ? <View pointerEvents="none" style={{ position: 'absolute', right: -4, top: -12, minWidth: 25, height: 25, borderRadius: 13, borderWidth: 3, borderColor: INK, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' }}><T size={12} color={WHITE}>{`${n}`}</T></View> : null;
}
/** Today's extra order and the stamp card it fills. */
export function Order({ save, day }: { save: Save; day: number }) {
  const want = wantOf(WANTS, day), done = stamped(save.today, day), got = gotOn(save.today, day), n = onCard(save.today);
  return (
    <View pointerEvents="none" accessible accessibilityLabel={done ? "Today's order is done" : `Today: ${want.text}, ${got} of ${want.need}`} style={{ height: 48, borderRadius: 8, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8 }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${done ? 100 : (got / want.need) * 100}%`, backgroundColor: done ? LIME : '#FFE9A8' }} />
      <View style={{ flex: 1 }}><T size={13} style={{ textAlign: 'left' }}>{done ? 'Done for today!' : `Today: ${want.text}`}</T><T size={10} style={{ textAlign: 'left' }}>{done ? `Stamp ${n} of ${CARD}. New one tomorrow.` : `${got}/${want.need}  prize +${giftOf(save.today.stamps + 1)}`}</T></View>
      <View style={{ flexDirection: 'row', gap: 2 }}>{Array.from({ length: CARD }, (_, i) => <View key={i} style={{ width: i === CARD - 1 ? 18 : 12, height: i === CARD - 1 ? 18 : 12, alignSelf: 'center', borderRadius: 9, borderWidth: 3, borderColor: INK, backgroundColor: i < n ? RED : WHITE }} />)}</View>
    </View>
  );
}
/** The same order on the card after a round. */
export function Stamp({ save, day, gift }: { save: Save; day: number; gift: number }) {
  const want = wantOf(WANTS, day), n = onCard(save.today);
  return gift ? <T size={13} color="#0A6A3C">{`${n === CARD ? 'Card full!' : 'Today is done!'} +${gift}, stamp ${n}/${CARD}`}</T> : stamped(save.today, day) ? null : <T size={12}>{`Today: ${gotOn(save.today, day)}/${want.need} ${want.short}`}</T>;
}
