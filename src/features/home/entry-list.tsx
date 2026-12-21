import { ChevronRightIcon } from 'lucide-react-native';
import { Fragment, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { SwipeDeleteAction } from '@/components/swipe-delete-action';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { displayTitle } from '@/domain/display-title';
import type { Entry } from '@/domain/entry';
import { formatEntryDate } from '@/lib/format-date';

export type DeleteRequest = (entry: Entry, closeRow: () => void) => void;

type EntrySectionProps = {
  title: string;
  entries: Entry[];
  onOpen: (entry: Entry) => void;
  onDelete: DeleteRequest;
};

export function EntrySection({ title, entries, onOpen, onDelete }: EntrySectionProps) {
  if (entries.length === 0) return null;
  return (
    <View className="gap-2">
      <View className="flex-row gap-2 px-1" accessibilityRole="header">
        <Text className="text-footnote font-semibold text-muted-foreground">{title}</Text>
        <Text className="text-footnote font-semibold text-muted-foreground">{entries.length}</Text>
      </View>
      <Card>
        {entries.map((entry, index) => (
          <Fragment key={entry.id}>
            {index > 0 && <View className="h-px bg-border" />}
            <EntryRow entry={entry} onOpen={onOpen} onDelete={onDelete} />
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

type EntryRowProps = {
  entry: Entry;
  onOpen: (entry: Entry) => void;
  onDelete: DeleteRequest;
};

function EntryRow({ entry, onOpen, onDelete }: EntryRowProps) {
  const swipeable = useRef<SwipeableMethods>(null);
  const requestDelete = () => onDelete(entry, () => swipeable.current?.close());

  return (
    <Swipeable
      ref={swipeable}
      friction={2}
      rightThreshold={46}
      renderRightActions={() => <SwipeDeleteAction onPress={requestDelete} />}>
      <Pressable
        role="button"
        accessibilityLabel={`${displayTitle(entry)}, ${formatEntryDate(entry.situationDate)}`}
        accessibilityActions={[{ name: 'delete', label: 'Supprimer' }]}
        onAccessibilityAction={(event) =>
          event.nativeEvent.actionName === 'delete' && requestDelete()
        }
        onPress={() => onOpen(entry)}
        className="min-h-16 flex-row items-center gap-3 bg-card px-4 py-3 active:bg-accent">
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} ellipsizeMode="tail" className="font-medium">
            {displayTitle(entry)}
          </Text>
          <Text className="text-footnote text-muted-foreground">
            {formatEntryDate(entry.situationDate)}
          </Text>
        </View>
        <Icon as={ChevronRightIcon} className="size-5 text-muted-foreground" />
      </Pressable>
    </Swipeable>
  );
}
