// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'clock.fill': 'schedule',
  'checkmark.shield.fill': 'verified-user',
  'hand.thumbsup.fill': 'thumb-up',
  'phone.fill': 'phone',
  'chart.bar.fill': 'bar-chart',
  'chart.line.uptrend.xyaxis': 'trending-up',
  'sparkles': 'auto-awesome',
  'exclamationmark.triangle.fill': 'warning',
  'exclamationmark.circle.fill': 'error',
  'checkmark.circle.fill': 'check-circle',
  'cube.box.fill': 'inventory-2',
  'building.2.fill': 'business',
  'arrow.right': 'arrow-forward',
  'arrow.triangle.swap': 'swap-horiz',
  'exclamationmark.triangle': 'warning',
  'checkmark.seal.fill': 'verified',
  'arrow.up.circle.fill': 'arrow-circle-up',
  'hand.thumbsdown.fill': 'thumb-down',
  'minus.circle.fill': 'remove-circle',
  'xmark': 'close',
  'xmark.circle.fill': 'cancel',
  'calendar.badge.clock': 'access-time',
  'info.circle.fill': 'info',
  'person.badge.plus.fill': 'person-add',
  'flag.fill': 'flag',
  'moon.stars.fill': 'nightlight',
  'trophy.fill': 'emoji-events',
  'bubble.left.and.bubble.right.fill': 'chat-bubble',
  photo: 'photo',
  mic: 'mic',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
