import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { PlusIcon } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Entry } from '@/domain/entry';
import { groupEntries } from '@/domain/group-entries';
import { EmptyState } from '@/features/home/empty-state';
import { DeleteEntryDialog } from '@/features/delete-entry/delete-entry-dialog';
import { EntrySection, type DeleteRequest } from '@/features/home/entry-list';
import { useEntryStore } from '@/store';

export default function Home() {
  const insets = useSafeAreaInsets();
  const entries = useEntryStore((state) => state.entries);
  const { drafts, completed } = useMemo(() => groupEntries(entries), [entries]);

  const openDetail = (entry: Entry) => router.push(`/entry/${entry.id}`);
  const create = () => router.push(`/entry/${randomUUID()}/edit/situation`);

  const [pendingDelete, setPendingDelete] = useState<{ entry: Entry; closeRow: () => void }>();
  const requestDelete: DeleteRequest = (entry, closeRow) => setPendingDelete({ entry, closeRow });
  const cancelDelete = () => {
    pendingDelete?.closeRow();
    setPendingDelete(undefined);
  };
  const confirmDelete = () => {
    if (pendingDelete) useEntryStore.getState().deleteEntry(pendingDelete.entry.id);
    setPendingDelete(undefined);
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <Text variant="h1" className="px-4 pb-4 pt-6">
        BeckCol
      </Text>
      {entries.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          contentContainerClassName="gap-7 px-4"
          contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}>
          <EntrySection
            title="À terminer"
            entries={drafts}
            onOpen={openDetail}
            onDelete={requestDelete}
          />
          <EntrySection
            title="Terminées"
            entries={completed}
            onOpen={openDetail}
            onDelete={requestDelete}
          />
        </ScrollView>
      )}
      <Button
        size="icon"
        accessibilityLabel="Nouvelle entrée"
        onPress={create}
        className="absolute right-5 size-15 rounded-full shadow-lg shadow-foreground/20"
        style={{ bottom: insets.bottom + 20 }}>
        <Icon as={PlusIcon} className="size-7 text-primary-foreground" />
      </Button>
      <DeleteEntryDialog
        open={pendingDelete !== undefined}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </View>
  );
}
