import { ArrowRightIcon, ChevronRightIcon, HeartIcon } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Emotion } from '@/domain/entry';
import { missingItems, STEPS, type MissingItem, type Step } from '@/domain/steps';
import { useEntryStore } from '@/store';

import type { FormValues } from './form';
import { IntensitySlider, IntensityValue } from './intensity-slider';
import { useFlush } from './use-autosave';
import { useStepNavigation } from './use-step-navigation';
import { WizardScreen } from './wizard-screen';

export function OutcomeStep({ id }: { id: string }) {
  const { control, getValues, setValue } = useFormContext<FormValues>();
  const emotions = useWatch({ control, name: 'emotions' });
  const flush = useFlush();
  const { goTo, closeToDetail } = useStepNavigation(id, 'outcome');
  const [touched, setTouched] = useState<Record<string, number>>({});
  const [missing, setMissing] = useState<MissingItem[]>([]);

  const afterOf = (emotion: Emotion) => touched[emotion.id] ?? emotion.after ?? emotion.before;

  const complete = () => {
    useEntryStore.getState().completeEntry(id);
    closeToDetail();
  };

  const finish = () => {
    setValue(
      'emotions',
      getValues('emotions').map((emotion) => {
        const after = afterOf(emotion);
        return after === undefined ? emotion : { ...emotion, after };
      })
    );
    flush();
    const items = missingItems(getValues());
    if (items.length === 0) complete();
    else setMissing(items);
  };

  const open = (step: Step) => {
    setMissing([]);
    goTo(step);
  };

  return (
    <WizardScreen id={id} step="outcome" primaryAction={{ label: 'Terminer', onPress: finish }}>
      {emotions.length === 0 ? (
        <NoEmotion onOpenEmotions={() => goTo('emotions')} />
      ) : (
        <View className="gap-5">
          <View>
            {emotions.map((emotion) => (
              <OutcomeRow
                key={emotion.id}
                emotion={emotion}
                after={afterOf(emotion)}
                onChange={(after) => setTouched((values) => ({ ...values, [emotion.id]: after }))}
              />
            ))}
          </View>
          <View className="flex-row items-center gap-2">
            <View className="h-3.5 w-0.5 rounded-full bg-muted-foreground" />
            <Text className="text-caption text-muted-foreground">
              Le repère indique l’intensité avant.
            </Text>
          </View>
        </View>
      )}
      <MissingItemsDialog
        items={missing}
        onClose={() => setMissing([])}
        onOpenStep={open}
        onComplete={complete}
      />
    </WizardScreen>
  );
}

type OutcomeRowProps = {
  emotion: Emotion;
  after: number | undefined;
  onChange: (after: number) => void;
};

function OutcomeRow({ emotion, after, onChange }: OutcomeRowProps) {
  return (
    <View className="gap-0.5 border-t border-border pb-3 pt-2">
      <View className="min-h-11 flex-row items-center gap-2.5">
        <Text className="flex-1 font-semibold">{emotion.label}</Text>
        {emotion.before !== undefined && (
          <Badge>
            <Text>Avant {emotion.before}</Text>
          </Badge>
        )}
        <View className="min-w-[58px] items-end">
          <IntensityValue value={after} />
        </View>
      </View>
      <IntensitySlider
        accessibilityLabel={`Intensité après ${emotion.label}`}
        value={after}
        onChange={onChange}
        marker={emotion.before}
      />
    </View>
  );
}

function NoEmotion({ onOpenEmotions }: { onOpenEmotions: () => void }) {
  return (
    <Card className="items-center gap-2.5 px-5 py-7">
      <View className="size-14 items-center justify-center rounded-full bg-accent">
        <Icon as={HeartIcon} className="size-6 text-accent-foreground" />
      </View>
      <Text className="text-center font-semibold">Aucune émotion notée</Text>
      <Text className="text-center text-subheadline text-muted-foreground">
        Ajoute au moins une émotion pour comparer ton état avant et après.
      </Text>
      <Pressable
        role="link"
        onPress={onOpenEmotions}
        className="mt-1.5 h-11 flex-row items-center gap-2 rounded-lg border border-border px-4 active:bg-accent">
        <Text className="text-[16px] font-medium">Aller à l’étape Émotions</Text>
        <Icon as={ArrowRightIcon} className="size-4 text-foreground" />
      </Pressable>
    </Card>
  );
}

type MissingItemsDialogProps = {
  items: MissingItem[];
  onClose: () => void;
  onOpenStep: (step: Step) => void;
  onComplete: () => void;
};

function MissingItemsDialog({ items, onClose, onOpenStep, onComplete }: MissingItemsDialogProps) {
  return (
    <AlertDialog open={items.length > 0} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="mx-4 gap-4 self-stretch bg-card px-5 pb-5 pt-6">
        <View className="gap-2">
          <AlertDialogTitle className="text-title-3 font-semibold">
            Il manque encore quelques éléments
          </AlertDialogTitle>
          <AlertDialogDescription className="text-subheadline text-muted-foreground">
            Touche un élément pour le compléter maintenant, ou termine l’entrée telle quelle.
          </AlertDialogDescription>
        </View>
        <View className="overflow-hidden rounded-lg border border-border">
          {items.map((item, index) => {
            const stepLabel = `Étape ${STEPS.indexOf(item.step) + 1}`;
            return (
              <Fragment key={item.step}>
                {index > 0 && <View className="h-px bg-border" />}
                <Pressable
                  role="button"
                  accessibilityLabel={`${item.message} · ${stepLabel}`}
                  onPress={() => onOpenStep(item.step)}
                  className="min-h-[52px] flex-row items-center gap-2.5 py-2 pl-3.5 pr-3 active:bg-accent">
                  <Text className="flex-1 text-[16px] font-medium">{item.message}</Text>
                  <Text className="text-footnote text-muted-foreground">{stepLabel}</Text>
                  <Icon as={ChevronRightIcon} className="size-[18px] text-muted-foreground" />
                </Pressable>
              </Fragment>
            );
          })}
        </View>
        <AlertDialogFooter className="flex-col gap-2.5">
          <AlertDialogAction className="min-h-12" onPress={onComplete}>
            <Text>Terminer quand même</Text>
          </AlertDialogAction>
          <AlertDialogCancel className="min-h-12 bg-card">
            <Text>Fermer</Text>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
