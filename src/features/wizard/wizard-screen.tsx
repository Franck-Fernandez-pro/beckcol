import { useNavigation, router } from 'expo-router';
import { XIcon } from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { isStepFilled, STEPS, type Step } from '@/domain/steps';

import type { FormValues } from './form';
import { buildStepStack, holdsStepsUpTo } from './step-stack';
import { StepIndicator } from './step-indicator';
import { STEP_COPY } from './steps-copy';

type WizardScreenProps = { id: string; step: Step; children?: ReactNode };

export function WizardScreen({ id, step, children }: WizardScreenProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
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

  const stackIsConsistent = () => holdsStepsUpTo(navigation.getState(), id, index);

  useEffect(() => {
    if (!stackIsConsistent()) rebuildStack(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function rebuildStack(to: number) {
    const state = navigation.getState();
    if (!state) return;
    // Le routeur attribue une clé aux nouvelles routes, mais le typage de reset l'exige déjà.
    navigation.reset(buildStepStack(state, id, to) as Parameters<typeof navigation.reset>[0]);
  }

  function goTo(target: Step) {
    const to = STEPS.indexOf(target);
    if (to === index) return;
    if (stackIsConsistent() && to === index + 1) router.push(`/entry/${id}/edit/${target}`);
    else if (stackIsConsistent() && to === index - 1) navigation.goBack();
    else rebuildStack(to);
  }

  const close = () => navigation.getParent()?.goBack();

  const copy = STEP_COPY[step];
  const previous = STEPS[index - 1];
  const next = STEPS[index + 1];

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
              Étape {index + 1} sur 6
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
          disabled={!next || !situationFilled}
          onPress={() => next && goTo(next)}>
          <Text>Suivant</Text>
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
