import { router } from 'expo-router';
import { ArrowRightIcon, ChevronLeftIcon, Trash2Icon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { displayTitle } from '@/domain/display-title';
import type { Entry } from '@/domain/entry';
import { firstIncompleteStep, stepNumber, type Step } from '@/domain/steps';
import { DeleteEntryDialog } from '@/features/delete-entry/delete-entry-dialog';
import { STEP_COPY } from '@/features/wizard/steps-copy';
import { formatEntryDate } from '@/lib/format-date';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { EmotionSummary } from './emotion-summary';
import { EntryCards } from './entry-cards';

export function DetailScreen({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const entry = useEntryStore(selectEntryById(id));
  const openStep = (step: Step) => router.push(`/entry/${id}/edit/${step}`);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const deleteEntry = () => {
    setConfirmingDelete(false);
    // Quitter d'abord : supprimer avant viderait le Détail pendant l'animation de retour.
    router.dismissTo('/');
    useEntryStore.getState().deleteEntry(id);
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="h-11 flex-row items-center px-2">
        <Pressable
          role="link"
          accessibilityLabel="BeckCol"
          onPress={() => router.dismissTo('/')}
          className="h-11 flex-row items-center gap-0.5 pr-2">
          <Icon as={ChevronLeftIcon} className="size-6 text-primary-text" />
          <Text className="text-primary-text">BeckCol</Text>
        </Pressable>
      </View>
      {entry && (
        <ScrollView
          contentContainerClassName="gap-4 px-4 pt-2"
          contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
          <Header entry={entry} />
          {!entry.completedAt && <Resume step={firstIncompleteStep(entry)} onResume={openStep} />}
          <EmotionSummary emotions={entry.emotions} />
          <EntryCards entry={entry} onOpenStep={openStep} />
          <DeleteLink onPress={() => setConfirmingDelete(true)} />
        </ScrollView>
      )}
      <DeleteEntryDialog
        open={confirmingDelete}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={deleteEntry}
      />
    </View>
  );
}

function Header({ entry }: { entry: Entry }) {
  return (
    <View className="gap-2 px-1">
      <Text variant="h2">{displayTitle(entry)}</Text>
      <View className="flex-row items-center gap-2.5">
        <Text className="text-subheadline text-muted-foreground">
          {formatEntryDate(entry.situationDate)}
        </Text>
        {entry.completedAt ? (
          <Badge className="bg-accent">
            <Text className="text-accent-foreground">Terminée</Text>
          </Badge>
        ) : (
          <Badge>
            <Text>Brouillon</Text>
          </Badge>
        )}
      </View>
    </View>
  );
}

function Resume({ step, onResume }: { step: Step; onResume: (step: Step) => void }) {
  return (
    <View className="gap-1.5">
      <Button className="min-h-[54px]" onPress={() => onResume(step)}>
        <Text>Reprendre</Text>
        <Icon as={ArrowRightIcon} className="size-[18px] text-primary-foreground" />
      </Button>
      <Text className="text-center text-caption text-muted-foreground">
        {`Reprend à l’étape ${stepNumber(step)} · ${STEP_COPY[step].title}`}
      </Text>
    </View>
  );
}

function DeleteLink({ onPress }: { onPress: () => void }) {
  return (
    <View className="items-center pt-2">
      <Pressable
        role="button"
        onPress={onPress}
        className="h-11 flex-row items-center gap-2 px-4 active:opacity-70">
        <Icon as={Trash2Icon} className="size-[18px] text-destructive" />
        <Text className="text-subheadline font-medium text-destructive">Supprimer l’entrée</Text>
      </Pressable>
    </View>
  );
}
