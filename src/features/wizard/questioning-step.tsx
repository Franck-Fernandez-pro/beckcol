import { Controller, useFormContext } from 'react-hook-form';
import { View } from 'react-native';

import { Textarea } from '@/components/ui/textarea';

import type { FormValues } from './entry-edit-session';
import { GuideQuestions } from './guide-questions';

export function QuestioningStep() {
  const { control } = useFormContext<FormValues>();

  return (
    <View className="gap-5">
      <GuideQuestions />
      <Controller
        control={control}
        name="questioning"
        render={({ field }) => (
          <Textarea
            accessibilityLabel="Mise en question"
            className="min-h-50"
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
    </View>
  );
}
