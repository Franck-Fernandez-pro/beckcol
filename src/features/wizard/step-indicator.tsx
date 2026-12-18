import { CheckIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { STEPS, type Step } from '@/domain/steps';
import { cn } from '@/lib/utils';

type StepIndicatorProps = {
  current: Step;
  filled: Record<Step, boolean>;
  disabled: boolean;
  onSelect: (step: Step) => void;
};

/** Six pastilles : courante (primary), remplie (accent + ✓), vide (cercle bordé). */
export function StepIndicator({ current, filled, disabled, onSelect }: StepIndicatorProps) {
  return (
    <View className="flex-1 flex-row items-center justify-center gap-1">
      {STEPS.map((step, index) => {
        const isCurrent = step === current;
        const isFilled = !isCurrent && filled[step];
        return (
          // Zone tactile de 44 pt de haut autour de la pastille de 26 pt ; se resserre sur un écran étroit.
          <Pressable
            key={step}
            role="button"
            disabled={disabled}
            accessibilityLabel={`Étape ${index + 1} sur 6`}
            accessibilityState={{ selected: isCurrent, disabled }}
            onPress={() => onSelect(step)}
            className="h-11 max-w-11 min-w-8 flex-1 items-center justify-center">
            <View
              className={cn(
                'size-[26px] items-center justify-center rounded-full border',
                isCurrent && 'border-primary bg-primary',
                isFilled && 'border-accent bg-accent',
                !isCurrent && !isFilled && 'border-border bg-transparent',
                disabled && !isCurrent && 'opacity-50'
              )}>
              {isFilled ? (
                <Icon as={CheckIcon} className="size-3.5 text-accent-foreground" strokeWidth={3} />
              ) : (
                <Text
                  className={cn(
                    'text-footnote font-semibold',
                    isCurrent ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {index + 1}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
