import { View } from 'react-native';
import { Btn, INK, LIME, RED, T, WHITE } from './ui';
import type { Good } from './goods';
import type { Till } from './useTill';

/** One line on the result card: a free round with something new, or a way to keep what was just tried. */
export function Offer({ good, keep, till, onTry }: { good: Good; keep: boolean; till: Till; onTry: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 54, borderRadius: 8, borderWidth: 3, borderColor: INK, backgroundColor: '#BFE9FF', paddingLeft: 10, paddingRight: 7, paddingBottom: 4 }}>
      <View style={{ flex: 1 }}><T size={14} style={{ textAlign: 'left' }}>{keep ? `Keep ${good.name}?` : good.name}</T><T size={11} style={{ textAlign: 'left' }}>{till.note || (keep ? good.line : 'Yours for one round, free')}</T></View>
      <Btn label={keep ? `Keep ${good.name} for ${till.price(good.sku, good.usd)}` : `Try ${good.name} free`} color={keep ? RED : LIME} h={38} off={!!till.busy} style={{ width: 104 }} onPress={() => (keep ? till.pay(good.sku) : onTry())}><T size={14} color={keep ? WHITE : INK}>{!keep ? 'TRY IT' : till.busy === good.sku ? '...' : till.price(good.sku, good.usd)}</T></Btn>
    </View>
  );
}
