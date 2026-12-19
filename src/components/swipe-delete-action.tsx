import { Trash2Icon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

export function SwipeDeleteAction({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      accessibilityLabel="Supprimer"
      accessibilityElementsHidden
      onPress={onPress}
      className="w-[92px] items-center justify-center gap-1 bg-destructive">
      <Icon as={Trash2Icon} className="size-5 text-destructive-foreground" />
      <Text className="text-footnote font-semibold text-destructive-foreground">Supprimer</Text>
    </Pressable>
  );
}
