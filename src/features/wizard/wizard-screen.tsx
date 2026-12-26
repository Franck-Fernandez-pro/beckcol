import { useFocusEffect } from 'expo-router';
import { XIcon } from 'lucide-react-native';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { isStepFilled, stepNumber, STEPS, type Step } from '@/domain/steps';

import type { FormValues } from './entry-edit-session';
import { StepIndicator } from './step-indicator';
import { STEP_COPY } from './steps-copy';
import { useStepNavigation } from './use-step-navigation';

type PrimaryAction = { label: string; onPress: () => void };

type WizardScreenProps = {
  id: string;
  step: Step;
  primaryAction?: PrimaryAction;
  children?: ReactNode;
};

export function WizardScreen({ id, step, primaryAction, children }: WizardScreenProps) {
  const insets = useSafeAreaInsets();
  const { control, getValues } = useFormContext<FormValues>();
  const index = STEPS.indexOf(step);
  const keyboardVisible = useKeyboardVisible();

  const values = useWatch({ control });
  const content = { ...getValues(), ...values } as FormValues;
  const situationFilled = isStepFilled(content, 'situation');
  const filled = Object.fromEntries(STEPS.map((s) => [s, isStepFilled(content, s)])) as Record<
    Step,
    boolean
  >;

  const { goTo, close, repairStack } = useStepNavigation(id, step);

  // Une étape poussée depuis le Détail ou Home n'est pas encore focus à son montage.
  useFocusEffect(
    useCallback(() => {
      repairStack();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const copy = STEP_COPY[step];
  const previous = STEPS[index - 1];
  const next = STEPS[index + 1];
  const primary = primaryAction ?? {
    label: 'Suivant',
    onPress: () => next && goTo(next),
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-background">
      <View className="flex-row items-center px-2 pb-1" style={{ paddingTop: insets.top + 8 }}>
        <Pressable
          role="button"
          accessibilityLabel="Fermer"
          onPress={close}
          className="size-11 items-center justify-center">
          <Icon as={XIcon} className="size-6 text-foreground" />
        </Pressable>
        <StepIndicator current={step} filled={filled} disabled={!situationFilled} onSelect={goTo} />
        <View className="size-11" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="grow"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        <Pressable
          accessible={false}
          onPress={Keyboard.dismiss}
          className="grow gap-5 px-5 pb-6 pt-2">
          <View className="gap-2">
            <Text className="text-footnote font-medium text-muted-foreground">
              Étape {stepNumber(step)} sur 6
            </Text>
            <Text variant="h2">{copy.title}</Text>
            <Text variant="muted">{copy.instruction}</Text>
          </View>
          {children ?? <Text variant="muted">Cette étape arrive bientôt.</Text>}
        </Pressable>
      </ScrollView>

      <View
        className="flex-row gap-3 border-t border-border bg-background px-4 pt-3"
        style={{ paddingBottom: keyboardVisible ? 12 : Math.max(insets.bottom, 12) }}>
        <Button
          variant="outline"
          className="flex-1"
          disabled={!previous}
          onPress={() => previous && goTo(previous)}>
          <Text>Précédent</Text>
        </Button>
        <Button
          className="flex-[1.4]"
          disabled={(!primaryAction && !next) || !situationFilled}
          onPress={primary.onPress}>
          <Text>{primary.label}</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardWillHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}
