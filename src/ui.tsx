import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { NATIVE } from './feel';
import { faceOf, hatOf, tubeOf } from './parts';
import { E, e, INK, k, l, P, p, R, r, S, star, type Mark } from './pen';

export { INK };
export const RED = '#FF3B30', YELL = '#FFCC00', BLUE = '#00B2FF', LIME = '#7ED957', WHITE = '#FFFFFF';
export const FONT = 'Bungee_400Regular';
export function T({ children, size = 16, color = INK, style, lines = 1 }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return <Text numberOfLines={lines} adjustsFontSizeToFit={lines === 1} allowFontScaling={false} style={[{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.22, color, textAlign: 'center' }, style]}>{children}</Text>;
}
/** Letters cut out of plywood: an ink rim and a solid block of shadow down to the right. */
export function Fat({ children, size = 40, color = WHITE, deep = Math.max(3, size * 0.13) }: { children: string; size?: number; color?: string; deep?: number }) {
  const rim = Math.max(2, size * 0.06), at: number[][] = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * rim, Math.sin((i * Math.PI) / 4) * rim]);
  for (const q of [0.35, 0.7, 1]) at.push([deep * q, deep * q + rim * 0.5]);
  return (
    <View accessible accessibilityLabel={children} style={{ paddingLeft: rim, paddingRight: rim + deep, paddingTop: rim, paddingBottom: rim + deep }}>
      {at.map(([x, y], i) => <T key={i} size={size} style={{ position: 'absolute', left: rim + x, right: rim + deep - x, top: rim + y }}>{children}</T>)}
      <T size={size} color={color}>{children}</T>
    </View>
  );
}
export const Art = memo(function Art({ marks, size, box, flat }: { marks: Mark[]; size: number; box?: [number, number, number]; flat?: string }) {
  const [x, y, w] = box ?? [-3, -3, 106];
  return (
    <Svg width={size} height={size} viewBox={`${x} ${y} ${w} ${w}`}>
      {marks.map((m, i) => <Path key={i} d={`M${m.pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}${m.closed ? 'Z' : ''}`} fill={m.fill ? flat ?? m.fill : 'none'} stroke={m.line ? flat ?? m.line : 'none'} strokeWidth={m.width} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
});
/** Larry from the chest up, for the menus. */
export const Bust = memo(function Bust({ face, hat, tube, size, flat }: { face: string; hat: string; tube: string; size: number; flat?: string }) {
  const bands = tubeOf(tube).bands, marks: Mark[] = [];
  for (let i = 4; i >= 0; i--) marks.push(R(bands[(i + 2) % bands.length], -30, -44 + i * 22, 60, 26, i === 0 ? 12 : 3));
  marks.push(...faceOf(face).marks());
  for (const m of hatOf(hat).marks()) marks.push({ ...m, pts: m.pts.map(([x, y]) => [x, y - 38] as const) as unknown as Mark['pts'] });
  return <Art box={[-70, -98, 140]} size={size} marks={marks} flat={flat} />;
});
const ICONS = {
  back: [k(INK, 16, 62, 20, 32, 50, 62, 80)], next: [k(INK, 16, 38, 20, 68, 50, 38, 80)], check: [k(INK, 17, 20, 54, 42, 76, 82, 26)],
  sound: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), l(INK, 8, 64, 36, 72, 50, 64, 64), l(INK, 8, 76, 24, 90, 50, 76, 76)], mute: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), k(INK, 9, 66, 38, 90, 62), k(INK, 9, 90, 38, 66, 62)],
  coin: [E(YELL, 50, 50, 42), e('#FFE680', 50, 50, 30), P(RED, ...star(50, 52, 22, 9))],
  dance: [k(INK, 9, 36, 76, 36, 22, 82, 12, 82, 66), E(RED, 25, 78, 14, 11), E(RED, 71, 68, 14, 11)],
  closet: [l(INK, 7, 50, 30, 50, 22, 58, 18, 50, 10, 42, 16), P(RED, 50, 28, 92, 62, 88, 72, 12, 72, 8, 62), p(YELL, 50, 40, 70, 58, 30, 58)],
  places: [S(RED, 50, 6, 82, 22, 80, 54, 50, 94, 20, 54, 18, 22), E(WHITE, 50, 38, 14)],
  shop: [P(YELL, 10, 44, 48, 8, 90, 8, 92, 50, 54, 90), E(WHITE, 74, 25, 8), k(INK, 8, 34, 50, 56, 70)],
  lock: [l(INK, 9, 30, 48, 32, 18, 68, 18, 70, 48), R(YELL, 18, 44, 64, 46, 6), e(INK, 50, 66, 7)],
  bird: [E('#9AA7C7', 46, 58, 32, 24), E('#9AA7C7', 72, 34, 15), P(YELL, 85, 32, 98, 38, 84, 42), E('#7484AD', 38, 56, 19, 12), e(INK, 74, 31, 3.5), l(INK, 6, 42, 80, 40, 94), l(INK, 6, 56, 80, 58, 94)],
  balloon: [E(RED, 50, 38, 28, 32), P(RED, 43, 78, 57, 78, 50, 68), l(INK, 5, 50, 80, 44, 96), e(WHITE, 40, 26, 6, 9)],
  sign: [R('#8B5A2B', 45, 52, 10, 44, 0), R(LIME, 10, 12, 80, 42, 6), l(WHITE, 8, 24, 27, 76, 27), l(WHITE, 8, 24, 41, 60, 41)],
  boss: [E('#FFD0A6', 50, 58, 28, 30), R(INK, 28, 6, 44, 26, 4), R(INK, 14, 28, 72, 9, 4), e(INK, 41, 54, 4), e(INK, 59, 54, 4), l(INK, 7, 36, 70, 50, 65, 64, 70)],
  badges: [P(BLUE, 24, 6, 48, 6, 58, 46, 38, 52), P(RED, 76, 6, 52, 6, 42, 46, 62, 52), E(YELL, 50, 66, 28), p(WHITE, ...star(50, 66, 17, 8))],
  bell: [S(YELL, 50, 10, 74, 30, 78, 60, 90, 76, 50, 80, 10, 76, 22, 60, 26, 30), E(RED, 50, 86, 9, 7)],
  star: [P(YELL, ...star(50, 54, 46, 20))], nostar: [P('#C9CEDA', ...star(50, 54, 46, 20))],
  bin: [R(WHITE, 24, 30, 52, 60, 6), R(RED, 14, 16, 72, 14, 4), k(INK, 6, 40, 44, 40, 76), k(INK, 6, 60, 44, 60, 76)],
  eye: [S(WHITE, 6, 50, 28, 26, 50, 18, 72, 26, 94, 50, 72, 74, 50, 82, 28, 74), E(BLUE, 50, 50, 18), e(INK, 50, 50, 8)],
  plus: [k(INK, 17, 50, 16, 50, 84), k(INK, 17, 16, 50, 84, 50)],
  head: [R(RED, 26, 10, 48, 84, 18), E(WHITE, 40, 40, 9, 11), E(WHITE, 60, 40, 9, 11), e(INK, 42, 42, 4), e(INK, 62, 42, 4), l(INK, 6, 38, 62, 50, 70, 62, 62)],
  left: [S(YELL, 90, 90, 70, 90, 42, 58, 20, 22, 36, 14, 60, 40), k(INK, 7, 24, 20, 8, 12), k(INK, 7, 28, 16, 24, 2), k(INK, 7, 20, 28, 4, 30)],
  right: [S(YELL, 10, 90, 30, 90, 58, 58, 80, 22, 64, 14, 40, 40), k(INK, 7, 76, 20, 92, 12), k(INK, 7, 72, 16, 76, 2), k(INK, 7, 80, 28, 96, 30)],
  hats: [R('#8B5A2B', 26, 26, 48, 40, 10), E('#8B5A2B', 50, 70, 46, 12), r(RED, 28, 52, 44, 11, 0)],
} satisfies Record<string, Mark[]>;
export type IconName = keyof typeof ICONS;
export const Icon = ({ is, size = 26 }: { is: IconName; size?: number }) => <Art marks={ICONS[is]} size={size} />;

/** A painted plank that stands off the wall and gets slapped flat. */
export function Btn({ label, onPress, color = YELL, text = INK, size = 22, h = 58, tilt = 0, style, off, children }: { label: string; onPress: () => void; color?: string; text?: string; size?: number; h?: number; tilt?: number; style?: StyleProp<ViewStyle>; off?: boolean; children?: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current, to = (toValue: number) => Animated.spring(v, { toValue, friction: 4, tension: 300, useNativeDriver: NATIVE }).start();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off }} disabled={off} onPressIn={() => to(1)} onPressOut={() => to(0)} onPress={onPress} style={[{ height: h, transform: [{ rotate: `${tilt}deg` }] }, style]}>
      {!off && <View style={[StyleSheet.absoluteFill, { left: 6, right: -6, top: 6, bottom: -6, borderRadius: 6, backgroundColor: INK }]} />}
      <Animated.View style={{ height: h, borderRadius: 6, borderWidth: 4, borderColor: INK, backgroundColor: off ? '#9AA3C2' : color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 9, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] }}>
        {children ?? <T size={size} color={text} style={{ flexShrink: 1 }}>{label}</T>}
      </Animated.View>
    </Pressable>
  );
}
export const Dot = ({ is, label, onPress, size = 44, color = WHITE }: { is: IconName; label: string; onPress: () => void; size?: number; color?: string }) => <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ width: size, height: size, borderRadius: 8, backgroundColor: color, borderWidth: 4, borderColor: INK, alignItems: 'center', justifyContent: 'center' }}><Icon is={is} size={size * 0.56} /></Pressable>;
/** A price tag with its hole. */
export const Tag = ({ children, color = WHITE, style, h = 40 }: { children: ReactNode; color?: string; style?: StyleProp<ViewStyle>; h?: number }) => <View style={[{ height: h, borderRadius: 6, borderTopLeftRadius: h * 0.45, borderBottomLeftRadius: h * 0.45, borderWidth: 4, borderColor: INK, backgroundColor: color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingLeft: 8, paddingRight: 10 }, style]}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: INK }} />{children}</View>;
/** The jagged sticker every sale needs. */
export function Burst({ children, size = 90, color = RED, arms = 14 }: { children: ReactNode; size?: number; color?: string; arms?: number }) {
  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><View style={StyleSheet.absoluteFill}><Art marks={[P(color, ...star(50, 50, 49, 39, arms))]} size={size} /></View>{children}</View>;
}
export function Pop({ children, wait = 0, tilt = 0, style }: { children: ReactNode; wait?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(wait), Animated.spring(v, { toValue: 1, friction: 4, tension: 130, useNativeDriver: NATIVE })]); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.2], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${tilt - 14}deg`, `${tilt}deg`] }) }] }]}>{children}</Animated.View>;
}
/** Leans from side to side like something full of air. */
export function Sway({ children, style, by = 3, ms = 460 }: { children: ReactNode; style?: StyleProp<ViewStyle>; by?: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(v, { toValue, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, [ms]);
  return <Animated.View style={[style, { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${-by}deg`, `${by}deg`] }) }] }]}>{children}</Animated.View>;
}
export function Float({ children, x, y, ms = 800 }: { children: ReactNode; x: number; y: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 110, top: y - 30, width: 220, alignItems: 'center', opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }, { scale: v.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0.4, 1.25, 1, 1] }) }] }}>{children}</Animated.View>;
}
/** Paper strips thrown from the middle. */
export function Bits({ n = 30 }: { n?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, far = 120 + ((i * 47) % 140), up = Math.sin(a) * far;
        return <Animated.View key={i} style={{ position: 'absolute', width: 9, height: 20 + (i % 3) * 6, backgroundColor: [RED, YELL, BLUE, LIME, WHITE][i % 5], opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * far] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, up - 60, up + 60] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * (300 + i * 20)}deg`] }) }] }} />;
      })}
    </View>
  );
}
