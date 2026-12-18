import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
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
  const flush = useAutosave(form);

  // ✕ comme geste de retour : on écrit avant le retrait de l'écran, pas après l'animation.
  const navigation = useNavigation();
  useEffect(() => {
    // 'beforeRemove' existe sur le navigateur parent mais n'est pas dans le typage générique.
    const parent = navigation as unknown as {
      addListener: (event: 'beforeRemove', callback: () => void) => () => void;
    };
    return parent.addListener('beforeRemove', flush);
  }, [navigation, flush]);

  return (
    <FormProvider {...form}>
      <Stack screenOptions={{ headerShown: false }} />
    </FormProvider>
  );
}
