import { ArrowRightIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Emotion } from '@/domain/entry';
import { cn } from '@/lib/utils';

export function EmotionSummary({ emotions }: { emotions: Emotion[] }) {
  if (emotions.length === 0) return null;
  const reassessed = emotions.some((emotion) => emotion.after !== undefined);
  const title = reassessed ? 'Émotions · avant → après' : 'Émotions · avant';

  return (
    <Card className="gap-1 px-4 pb-2.5 pt-3.5">
      <Text role="heading" className="text-caption font-semibold text-muted-foreground">
        {title}
      </Text>
      {emotions.map((emotion, index) => (
        <View
          key={emotion.id}
          accessible
          accessibilityLabel={rowLabel(emotion)}
          className={cn(
            'min-h-13 flex-row items-center gap-3',
            index > 0 && 'border-t border-border'
          )}>
          <Text className="flex-1 font-medium">{emotion.label}</Text>
          <Text
            className={cn(
              'text-title-2 font-semibold tabular-nums',
              reassessed && 'text-muted-foreground'
            )}>
            {emotion.before ?? '–'}
          </Text>
          {reassessed && (
            <>
              <Icon
                as={ArrowRightIcon}
                className={cn(
                  'size-[18px] text-muted-foreground',
                  emotion.after === undefined && 'opacity-0'
                )}
              />
              <Text className="min-w-6 text-right text-title-2 font-bold tabular-nums text-primary-text">
                {emotion.after ?? ''}
              </Text>
            </>
          )}
        </View>
      ))}
      {!reassessed && (
        <Text className="text-caption text-muted-foreground">
          Après : à réévaluer à l’étape Résultat.
        </Text>
      )}
    </Card>
  );
}

function rowLabel({ label, before, after }: Emotion) {
  const parts = [label, before === undefined ? 'avant à évaluer' : `avant ${before}`];
  if (after !== undefined) parts.push(`après ${after}`);
  return parts.join(', ');
}
