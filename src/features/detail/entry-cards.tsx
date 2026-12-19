import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Text } from '@/components/ui/text';
import { ThoughtRows, ValueRows } from '@/components/value-rows';
import type { Entry } from '@/domain/entry';
import { isStepFilled, type Step } from '@/domain/steps';

type EntryCardsProps = { entry: Entry; onOpenStep: (step: Step) => void };

export function EntryCards({ entry, onOpenStep }: EntryCardsProps) {
  const card = (step: Step) => ({ step, empty: !isStepFilled(entry, step), onOpenStep });

  return (
    <>
      <EntryCard title="Situation" {...card('situation')}>
        <Text>{entry.situation}</Text>
      </EntryCard>
      <EntryCard title="Pensées automatiques" {...card('automatic-thoughts')}>
        <ThoughtRows thoughts={entry.automaticThoughts} />
      </EntryCard>
      <EntryCard
        title="Émotions"
        {...card('emotions')}
        // La carte liste aussi les émotions sans intensité (« À évaluer ») : elle n'est vide que sans émotion.
        empty={entry.emotions.length === 0}>
        <ValueRows
          rows={entry.emotions.map((emotion) => ({
            key: emotion.id,
            label: emotion.label,
            value: emotion.before === undefined ? 'À évaluer' : `${emotion.before} / 10`,
          }))}
        />
      </EntryCard>
      <EntryCard title="Mise en question" {...card('questioning')}>
        <Text>{entry.questioning}</Text>
      </EntryCard>
      <EntryCard title="Pensées réalistes" {...card('realistic-thoughts')}>
        <ThoughtRows thoughts={entry.realisticThoughts} />
      </EntryCard>
    </>
  );
}

type EntryCardProps = {
  title: string;
  empty: boolean;
  step: Step;
  onOpenStep: (step: Step) => void;
  children: ReactNode;
};

function EntryCard({ title, empty, step, onOpenStep, children }: EntryCardProps) {
  return (
    <Card>
      <Collapsible defaultOpen>
        <View className="min-h-13 flex-row items-center pr-1">
          <CollapsibleTrigger
            accessibilityLabel={title}
            className="min-h-13 flex-1 flex-row items-center gap-2 pl-4">
            <Text className="font-semibold">{title}</Text>
            <CollapsibleChevron className="size-[18px] text-muted-foreground" />
          </CollapsibleTrigger>
          <Pressable
            role="link"
            accessibilityLabel={`Modifier ${title}`}
            onPress={() => onOpenStep(step)}
            className="min-h-11 justify-center px-3">
            <Text className="text-subheadline font-medium text-primary-text">Modifier</Text>
          </Pressable>
        </View>
        <CollapsibleContent className="gap-2.5 px-4 pb-4">
          {empty ? (
            <View className="flex-row flex-wrap items-center">
              <Text className="text-subheadline text-muted-foreground">Non renseigné ·</Text>
              <Pressable
                role="link"
                accessibilityLabel={`Compléter ${title}`}
                onPress={() => onOpenStep(step)}
                hitSlop={12}
                className="pl-1">
                <Text className="text-subheadline font-semibold text-primary-text">Compléter</Text>
              </Pressable>
            </View>
          ) : (
            children
          )}
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
