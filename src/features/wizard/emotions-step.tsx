import Slider from '@react-native-community/slider';
import { randomUUID } from 'expo-crypto';
import { CheckIcon, PlusIcon, XIcon } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { withUniwind } from 'uniwind';

import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { customEmotions, hasEmotion, PREDEFINED_EMOTIONS } from '@/domain/emotions';
import { cn } from '@/lib/utils';
import { useEntryStore } from '@/store';

import type { FormValues } from './form';

const UNRATED_POSITION = 5;

export function EmotionsStep() {
  const { control, getValues } = useFormContext<FormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'emotions', keyName: 'key' });

  const entries = useEntryStore((state) => state.entries);
  const id = getValues('id');
  const chips = useMemo(
    () => [...PREDEFINED_EMOTIONS, ...customEmotions(entries.filter((entry) => entry.id !== id))],
    [entries, id]
  );
  const selected = chips.filter((label) => hasEmotion(fields, label));

  const add = (label: string) => {
    const trimmed = label.trim();
    if (trimmed === '' || hasEmotion(fields, trimmed)) return;
    const chipLabel = chips.find((chip) => hasEmotion([{ label: chip }], trimmed));
    append({ id: randomUUID(), label: chipLabel ?? trimmed });
  };

  const onChipsChange = (next: string[]) => {
    const added = next.find((label) => !selected.includes(label));
    if (added) add(added);
  };

  return (
    <View className="gap-5">
      <ToggleGroup
        type="multiple"
        value={selected}
        onValueChange={onChipsChange}
        accessibilityLabel="Émotions"
        className="flex-wrap gap-2">
        {chips.map((label) => {
          const isSelected = selected.includes(label);
          return (
            <ToggleGroupItem
              key={label}
              value={label}
              accessibilityLabel={label}
              disabled={isSelected}
              className={cn(
                'h-11 gap-1.5 rounded-full border px-3.5 opacity-100',
                isSelected ? 'border-transparent bg-accent pl-[11px]' : 'border-border bg-card'
              )}>
              {isSelected && <Icon as={CheckIcon} className="size-4 text-accent-foreground" />}
              <Text
                className={cn(
                  'text-subheadline font-medium',
                  isSelected ? 'text-accent-foreground' : 'text-foreground'
                )}>
                {label}
              </Text>
            </ToggleGroupItem>
          );
        })}
        <OtherEmotion onSubmit={add} />
      </ToggleGroup>

      {fields.length === 0 ? (
        <Text className="border-t border-border pt-3.5 text-subheadline text-muted-foreground">
          Choisis une ou plusieurs émotions ci-dessus. Tu pourras ensuite noter leur intensité.
        </Text>
      ) : (
        <View>
          {fields.map((field, index) => (
            <Controller
              key={field.key}
              control={control}
              name={`emotions.${index}.before`}
              render={({ field: { value, onChange } }) => (
                <EmotionRow
                  label={field.label}
                  before={value}
                  onChange={onChange}
                  onRemove={() => remove(index)}
                />
              )}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function OtherEmotion({ onSubmit }: { onSubmit: (label: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState('');

  const close = () => {
    setEditing(false);
    setLabel('');
  };

  if (editing) {
    return (
      <Input
        accessibilityLabel="Autre émotion"
        placeholder="Nom de l’émotion"
        className="h-11 min-h-11 min-w-40 rounded-full px-3.5 text-subheadline"
        autoFocus
        returnKeyType="done"
        value={label}
        onChangeText={setLabel}
        onSubmitEditing={() => {
          onSubmit(label);
          close();
        }}
        onBlur={close}
      />
    );
  }

  return (
    <Pressable
      role="button"
      accessibilityLabel="Autre…"
      onPress={() => setEditing(true)}
      className="h-11 flex-row items-center gap-1.5 rounded-full border border-dashed border-muted-foreground pl-[11px] pr-3.5">
      <Icon as={PlusIcon} className="size-4 text-muted-foreground" />
      <Text className="text-subheadline font-medium text-muted-foreground">Autre…</Text>
    </Pressable>
  );
}

type EmotionRowProps = {
  label: string;
  before: number | undefined;
  onChange: (before: number) => void;
  onRemove: () => void;
};

const StyledSlider = withUniwind(Slider);

function EmotionRow({ label, before, onChange, onRemove }: EmotionRowProps) {
  const rated = before !== undefined;
  const set = (value: number) => onChange(Math.round(value));

  return (
    <View className="gap-0.5 border-t border-border pb-3 pt-2">
      <View className="min-h-11 flex-row items-center gap-2.5">
        <Text className="flex-1 font-semibold">{label}</Text>
        {rated ? (
          <View className="flex-row items-baseline gap-0.5">
            <Text className="text-value font-semibold tabular-nums text-primary-text">
              {before}
            </Text>
            <Text className="text-subheadline text-muted-foreground">/10</Text>
          </View>
        ) : (
          <Text className="text-subheadline text-muted-foreground">À évaluer</Text>
        )}
        <Pressable
          role="button"
          accessibilityLabel={`Retirer ${label}`}
          onPress={onRemove}
          className="-mr-3 size-11 items-center justify-center">
          <Icon as={XIcon} className="size-[18px] text-muted-foreground" />
        </Pressable>
      </View>
      <View className="flex-row items-center gap-2.5">
        <Text className="min-w-[18px] text-center text-caption tabular-nums text-muted-foreground">
          0
        </Text>
        <StyledSlider
          accessibilityLabel={`Intensité ${label}`}
          className={cn('h-11 flex-1', !rated && 'opacity-55')}
          minimumValue={0}
          maximumValue={10}
          step={1}
          value={before ?? UNRATED_POSITION}
          onValueChange={set}
          // Toucher le curseur au milieu sans le bouger ne déclenche pas onValueChange.
          onSlidingComplete={set}
          minimumTrackTintColorClassName={rated ? 'accent-primary' : 'accent-muted'}
          maximumTrackTintColorClassName="accent-muted"
        />
        <Text className="min-w-[18px] text-center text-caption tabular-nums text-muted-foreground">
          10
        </Text>
      </View>
    </View>
  );
}
