import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import type { Thought } from '@/domain/entry';
import { cn } from '@/lib/utils';

export type ValueRow = { key: string; label: string; value: string };

export function ValueRows({ rows }: { rows: ValueRow[] }) {
  return rows.map((row, index) => (
    <View
      key={row.key}
      className={cn('flex-row items-baseline gap-3', index > 0 && 'border-t border-border pt-2.5')}>
      <Text className="flex-1">{row.label}</Text>
      <Text className="text-footnote font-semibold tabular-nums text-muted-foreground">
        {row.value}
      </Text>
    </View>
  ));
}

export function ThoughtRows({ thoughts }: { thoughts: Thought[] }) {
  return (
    <ValueRows
      rows={thoughts.map((thought) => ({
        key: thought.id,
        label: thought.text,
        value: `${thought.belief} %`,
      }))}
    />
  );
}
