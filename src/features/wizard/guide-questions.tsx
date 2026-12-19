import { LightbulbIcon } from 'lucide-react-native';
import { View } from 'react-native';

import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { GUIDE_QUESTIONS } from '@/domain/guide-questions';

export function GuideQuestions() {
  return (
    <Collapsible className="rounded-lg bg-accent">
      <CollapsibleTrigger
        accessibilityLabel={`Questions-guides ${GUIDE_QUESTIONS.length}`}
        className="min-h-13 flex-row items-center gap-2.5 px-3.5">
        <Icon as={LightbulbIcon} className="size-5 text-accent-foreground" />
        <Text className="flex-1 font-semibold text-accent-foreground">Questions-guides</Text>
        <Text className="text-footnote font-medium text-accent-foreground">
          {GUIDE_QUESTIONS.length}
        </Text>
        <CollapsibleChevron className="size-4.5 text-accent-foreground" />
      </CollapsibleTrigger>
      <CollapsibleContent className="gap-2.5 px-4 pb-4">
        {GUIDE_QUESTIONS.map((question, index) => (
          <View key={question} className="flex-row gap-2.5">
            <Text className="min-w-4 text-subheadline font-semibold tabular-nums text-accent-foreground">
              {`${index + 1}.`}
            </Text>
            <Text className="flex-1 text-subheadline text-accent-foreground">{question}</Text>
          </View>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
