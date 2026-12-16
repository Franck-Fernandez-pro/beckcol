import { PlusIcon } from 'lucide-react-native';
import { ScrollView } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

// Écran de démonstration du thème BeckCol, remplacé par la Home dans une issue suivante.
export default function DemoScreen() {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-7 px-4 py-6"
      contentInsetAdjustmentBehavior="automatic">
      <Text role="heading" className="font-bold text-large-title">
        BeckCol
      </Text>
      <Text>
        Les cinq colonnes de Beck, au calme. Le thème suit le réglage clair ou sombre de ton iPhone.
      </Text>
      <Button>
        <Icon as={PlusIcon} />
        <Text>Nouvelle entrée</Text>
      </Button>
      <Text className="text-primary-text">Modifier</Text>
    </ScrollView>
  );
}
