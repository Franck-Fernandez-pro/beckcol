import { ChevronRightIcon } from 'lucide-react-native';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { displayTitle } from '@/domain/display-title';
import type { Entry } from '@/domain/entry';
import { formatEntryDate } from '@/lib/format-date';

type EntrySectionProps = {
  title: string;
  entries: Entry[];
  onOpen: (entry: Entry) => void;
};

/** Section de la Home (« À terminer », « Terminées ») ; masquée quand elle est vide. */
export function EntrySection({ title, entries, onOpen }: EntrySectionProps) {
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
            <Pressable
              role="button"
              accessibilityLabel={`${displayTitle(entry)}, ${formatEntryDate(entry.situationDate)}`}
              onPress={() => onOpen(entry)}
              className="min-h-16 flex-row items-center gap-3 px-4 py-3 active:bg-accent">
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
          </Fragment>
        ))}
      </Card>
    </View>
  );
}
