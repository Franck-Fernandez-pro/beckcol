import Slider from '@react-native-community/slider';
import { randomUUID } from 'expo-crypto';
import { PlusIcon, Trash2Icon } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { Pressable as GesturePressable } from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { withUniwind } from 'uniwind';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import type { FormValues } from './form';

const DEFAULT_BELIEF = 50;

type ThoughtListProps = {
  name: 'automaticThoughts' | 'realisticThoughts';
  title: string;
};

export function ThoughtList({ name, title }: ThoughtListProps) {
  const { control } = useFormContext<FormValues>();
  const { fields, append, remove } = useFieldArray({ control, name, keyName: 'key' });
  const [text, setText] = useState('');
  const [belief, setBelief] = useState(DEFAULT_BELIEF);
  const canAdd = text.trim() !== '';

  const add = () => {
    append({ id: randomUUID(), text: text.trim(), belief });
    setText('');
    setBelief(DEFAULT_BELIEF);
  };

  return (
    <View className="gap-5">
      <Card className="gap-2.5 p-3.5">
        <Textarea
          className="min-h-[72px] px-3.5 py-3"
          accessibilityLabel="Nouvelle pensée"
          placeholder="Ex. « Je ne suis pas à la hauteur »"
          value={text}
          onChangeText={setText}
        />
        <View className="flex-row items-baseline gap-2 pt-1">
          <Text className="flex-1 text-subheadline font-medium">Conviction</Text>
          <Text className="text-value font-semibold tabular-nums text-primary-text">
            {belief} %
          </Text>
        </View>
        <View className="flex-row items-center gap-2.5">
          <Text className="text-caption tabular-nums text-muted-foreground">0 %</Text>
          <BeliefSlider
            accessibilityLabel="Conviction de la nouvelle pensée"
            value={belief}
            onChange={setBelief}
          />
          <Text className="text-caption tabular-nums text-muted-foreground">100 %</Text>
        </View>
        <Button
          variant={canAdd ? 'default' : 'outline'}
          className={cn('min-h-12', !canAdd && 'bg-card')}
          disabled={!canAdd}
          onPress={add}>
          <Icon as={PlusIcon} className="size-[18px]" />
          <Text className={cn(!canAdd && 'font-medium')}>Ajouter</Text>
        </Button>
      </Card>

      {fields.length > 0 && (
        <View className="gap-2">
          <Text role="heading" className="px-1 text-caption font-semibold text-muted-foreground">
            {title} · {fields.length}
          </Text>
          {fields.map((field, index) => {
            const onDelete = () => remove(index);
            return (
              <View key={field.key} className="overflow-hidden rounded-lg">
                <Swipeable
                  friction={2}
                  rightThreshold={46}
                  renderRightActions={() => <DeleteAction onPress={onDelete} />}>
                  <Card className="gap-0.5 px-3.5 pb-1 pt-3">
                    <Controller
                      control={control}
                      name={`${name}.${index}.text`}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <ThoughtText
                          value={value}
                          onChange={onChange}
                          onBlur={onBlur}
                          onDelete={onDelete}
                        />
                      )}
                    />
                    <Controller
                      control={control}
                      name={`${name}.${index}.belief`}
                      render={({ field: { value, onChange } }) => (
                        <View className="flex-row items-center gap-2.5">
                          <Text className="text-caption text-muted-foreground">Conviction</Text>
                          <BeliefSlider
                            accessibilityLabel="Conviction"
                            value={value}
                            onChange={onChange}
                          />
                          <Text className="min-w-11 text-right text-subheadline font-semibold tabular-nums">
                            {value} %
                          </Text>
                        </View>
                      )}
                    />
                  </Card>
                </Swipeable>
              </View>
            );
          })}
          <Text className="px-1 text-caption text-muted-foreground">
            Touche un texte pour le modifier, glisse vers la gauche pour supprimer.
          </Text>
        </View>
      )}
    </View>
  );
}

type ThoughtTextProps = {
  value: string;
  onChange: (text: string) => void;
  onBlur: () => void;
  onDelete: () => void;
};

// TextInput seulement au toucher, via Gesture Handler : sinon glisser la ligne ouvre le clavier.
function ThoughtText({ value, onChange, onBlur, onDelete }: ThoughtTextProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <Textarea
        accessibilityLabel="Pensée"
        className="min-h-0 rounded-none border-0 bg-transparent p-0"
        scrollEnabled={false}
        autoFocus
        value={value}
        onChangeText={onChange}
        onBlur={() => {
          onBlur();
          setEditing(false);
        }}
      />
    );
  }

  return (
    <GesturePressable
      role="button"
      accessibilityLabel={`Pensée : ${value}`}
      accessibilityHint="Touche pour modifier"
      accessibilityActions={[{ name: 'delete', label: 'Supprimer' }]}
      onAccessibilityAction={(event) => event.nativeEvent.actionName === 'delete' && onDelete()}
      onPress={() => setEditing(true)}
      hitSlop={{ top: 12, bottom: 8 }}>
      <Text>{value}</Text>
    </GesturePressable>
  );
}

function DeleteAction({ onPress }: { onPress: () => void }) {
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

type BeliefSliderProps = {
  accessibilityLabel: string;
  value: number;
  onChange: (value: number) => void;
};

const StyledSlider = withUniwind(Slider);

function BeliefSlider({ accessibilityLabel, value, onChange }: BeliefSliderProps) {
  return (
    <StyledSlider
      accessibilityLabel={accessibilityLabel}
      className="h-11 flex-1"
      minimumValue={0}
      maximumValue={100}
      step={5}
      value={value}
      onValueChange={(next) => onChange(Math.round(next))}
      minimumTrackTintColorClassName="accent-primary"
      maximumTrackTintColorClassName="accent-muted"
    />
  );
}
