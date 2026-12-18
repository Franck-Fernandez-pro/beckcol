import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { formSchema, initialValues, type FormValues } from '@/features/wizard/form';
import { useAutosave } from '@/features/wizard/use-autosave';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

/** Un seul formulaire pour les six étapes, initialisé depuis le store (ou vide pour un nouvel id). */
export default function EditLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Lu une seule fois : le formulaire devient ensuite la source de vérité, le store en est le reflet.
  const [defaultValues] = useState(() =>
    initialValues(id, selectEntryById(id)(useEntryStore.getState()))
  );
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    mode: 'onChange',
  });
  useAutosave(form);

  return (
    <FormProvider {...form}>
      <Stack screenOptions={{ headerShown: false }} />
    </FormProvider>
  );
}
