import { useFormContext, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Text } from '@/components/ui/text';
import { ThoughtRows } from '@/components/value-rows';

import type { FormValues } from './entry-edit-session';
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

  if (thoughts.length === 0) return null;

  return (
    <Collapsible defaultOpen className="rounded-lg bg-muted">
      <CollapsibleTrigger className="min-h-12 flex-row items-center gap-2.5 px-3.5">
        <Text className="flex-1 text-caption font-semibold text-muted-foreground">
          Mes pensées automatiques
        </Text>
        <CollapsibleChevron className="size-[18px] text-muted-foreground" />
      </CollapsibleTrigger>
      <CollapsibleContent className="gap-2.5 px-3.5 pb-3.5">
        <ThoughtRows thoughts={thoughts} />
      </CollapsibleContent>
    </Collapsible>
  );
}
