import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { Text } from '@/components/ui/text';

// Cinq colonnes de hauteurs inégales, la quatrième en primary (design/reference-html/Home-vide).
const BARS = [
  { x: 6, y: 44, height: 34 },
  { x: 23, y: 26, height: 52 },
  { x: 40, y: 36, height: 42 },
  { x: 57, y: 18, height: 60, highlight: true },
  { x: 74, y: 30, height: 48 },
];

const color = (value: string | number | undefined) => (typeof value === 'string' ? value : 'none');

export function EmptyState() {
  const [ring, primary] = useCSSVariable(['--color-ring', '--color-primary']);
  return (
    <View className="flex-1 items-center justify-center gap-3 px-10 pb-24">
      <View className="mb-3 size-30 items-center justify-center rounded-full bg-accent">
        <Svg aria-hidden width={84} height={84} viewBox="0 0 96 96">
          {BARS.map(({ highlight, ...bar }) => (
            <Rect
              key={bar.x}
              {...bar}
              width={11}
              rx={5.5}
              fill={color(highlight ? primary : ring)}
              opacity={highlight ? 1 : 0.55}
            />
          ))}
        </Svg>
      </View>
      <Text variant="h4" className="text-center">
        Aucune entrée pour l’instant
      </Text>
      <Text variant="muted" className="text-center">
        Quand une émotion te bouscule, note la situation, tes pensées et ce que tu ressens. Tu
        pourras compléter plus tard, au calme.
      </Text>
      <Text className="mt-2 text-center">Touche + pour commencer.</Text>
    </View>
  );
}
