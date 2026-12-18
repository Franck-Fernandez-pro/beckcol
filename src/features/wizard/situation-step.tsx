import DateTimePicker from '@react-native-community/datetimepicker';
import { useMemo } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { displayTitle } from '@/domain/display-title';

import type { FormValues } from './form';

export function SituationStep() {
  const { control } = useFormContext<FormValues>();
  const situation = useWatch({ control, name: 'situation' });
  const accent = useCSSVariable('--color-primary-text');
  // « Jamais dans le futur » : le maximum est fixé à l'ouverture de l'écran.
  const now = useMemo(() => new Date(), []);

  return (
    <View className="gap-5">
      <Controller
        control={control}
        name="situation"
        render={({ field }) => (
          <Textarea
            accessibilityLabel="Situation"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            autoFocus={field.value === ''}
          />
        )}
      />

      <Controller
        control={control}
        name="situationDate"
        render={({ field }) => {
          const value = new Date(field.value);
          const onChange = (_: unknown, date?: Date) => date && field.onChange(date.toISOString());
          const tint = typeof accent === 'string' ? accent : undefined;
          return (
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <Text className="font-medium">Date et heure</Text>
              <View className="flex-row items-center gap-2">
                <DateTimePicker
                  mode="date"
                  display="compact"
                  locale="fr-FR"
                  value={value}
                  maximumDate={now}
                  accentColor={tint}
                  onChange={onChange}
                />
                <DateTimePicker
                  mode="time"
                  display="compact"
                  locale="fr-FR"
                  value={value}
                  maximumDate={now}
                  accentColor={tint}
                  onChange={onChange}
                />
              </View>
            </View>
          );
        }}
      />

      <View className="gap-1.5">
        <Text className="text-subheadline font-medium text-muted-foreground">
          Titre (optionnel)
        </Text>
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <Input
              accessibilityLabel="Titre (optionnel)"
              placeholder={situation.trim() ? displayTitle({ situation }) : undefined}
              value={field.value ?? ''}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              returnKeyType="done"
            />
          )}
        />
      </View>
    </View>
  );
}
