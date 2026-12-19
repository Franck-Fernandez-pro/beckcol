import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

import type { FormValues } from './form';
import { ThoughtList } from './thought-list';

export function RealisticThoughtsStep() {
  return (
    <View className="gap-5">
      <AutomaticThoughtsReminder />
      <ThoughtList name="realisticThoughts" title="Pensées réalistes ajoutées" />
    </View>
  );
}

function AutomaticThoughtsReminder() {
  const { control } = useFormContext<FormValues>();
  const thoughts = useWatch({ control, name: 'automaticThoughts' });
  const [open, setOpen] = useState(true);

  if (thoughts.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg bg-muted">
      <CollapsibleTrigger className="min-h-12 flex-row items-center gap-2.5 px-3.5">
        <Text className="flex-1 text-caption font-semibold text-muted-foreground">
          Mes pensées automatiques
        </Text>
        <Icon
          as={open ? ChevronUpIcon : ChevronDownIcon}
          className="size-[18px] text-muted-foreground"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="gap-2.5 px-3.5 pb-3.5">
        {thoughts.map((thought, index) => (
          <View
            key={thought.id}
            className={cn(
              'flex-row items-baseline gap-3',
              index > 0 && 'border-t border-border pt-2.5'
            )}>
            <Text className="flex-1 text-[16px] leading-[23px]">{thought.text}</Text>
            <Text className="text-footnote font-semibold tabular-nums text-muted-foreground">
              {thought.belief} %
            </Text>
          </View>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
