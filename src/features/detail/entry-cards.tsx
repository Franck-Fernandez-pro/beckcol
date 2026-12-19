import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Entry, Thought } from '@/domain/entry';
import type { Step } from '@/domain/steps';
import { cn } from '@/lib/utils';

type EntryCardsProps = { entry: Entry; onOpenStep: (step: Step) => void };

export function EntryCards({ entry, onOpenStep }: EntryCardsProps) {
  const card = (step: Step) => ({ step, onOpenStep });

  return (
    <>
      <EntryCard title="Situation" empty={entry.situation.trim() === ''} {...card('situation')}>
        <Paragraph>{entry.situation}</Paragraph>
      </EntryCard>
      <EntryCard
        title="Pensées automatiques"
        empty={entry.automaticThoughts.length === 0}
        {...card('automatic-thoughts')}>
        <ThoughtRows thoughts={entry.automaticThoughts} />
      </EntryCard>
      <EntryCard title="Émotions" empty={entry.emotions.length === 0} {...card('emotions')}>
        {entry.emotions.map((emotion, index) => (
          <Row key={emotion.id} first={index === 0}>
            <Text className="flex-1 text-[16px] leading-[23px]">{emotion.label}</Text>
            <Value>{emotion.before === undefined ? 'À évaluer' : `${emotion.before} / 10`}</Value>
          </Row>
        ))}
      </EntryCard>
      <EntryCard
        title="Mise en question"
        empty={(entry.questioning ?? '').trim() === ''}
        {...card('questioning')}>
        <Paragraph>{entry.questioning}</Paragraph>
      </EntryCard>
      <EntryCard
        title="Pensées réalistes"
        empty={entry.realisticThoughts.length === 0}
        {...card('realistic-thoughts')}>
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
  const [open, setOpen] = useState(true);

  return (
    <Card>
      <Collapsible open={open} onOpenChange={setOpen}>
        <View className="min-h-13 flex-row items-center pr-1">
          <CollapsibleTrigger
            accessibilityLabel={title}
            className="min-h-13 flex-1 flex-row items-center gap-2 pl-4">
            <Text className="font-semibold">{title}</Text>
            <Icon
              as={open ? ChevronUpIcon : ChevronDownIcon}
              className="size-[18px] text-muted-foreground"
            />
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

function Paragraph({ children }: { children: ReactNode }) {
  return <Text className="text-[16px] leading-[23px]">{children}</Text>;
}

function ThoughtRows({ thoughts }: { thoughts: Thought[] }) {
  return thoughts.map((thought, index) => (
    <Row key={thought.id} first={index === 0}>
      <Text className="flex-1 text-[16px] leading-[23px]">{thought.text}</Text>
      <Value>{`${thought.belief} %`}</Value>
    </Row>
  ));
}

function Row({ first, children }: { first: boolean; children: ReactNode }) {
  return (
    <View
      className={cn('flex-row items-baseline gap-3', !first && 'border-t border-border pt-2.5')}>
      {children}
    </View>
  );
}

function Value({ children }: { children: string }) {
  return (
    <Text className="text-footnote font-semibold tabular-nums text-muted-foreground">
      {children}
    </Text>
  );
}
