import { useNavigation } from 'expo-router';
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { AppState } from 'react-native';

import type { Entry } from '@/domain/entry';
import { reassess } from '@/domain/outcome';
import { missingItems, type MissingItem } from '@/domain/steps';
import { useEntryStore } from '@/store';
import { selectEntryById, type EntryInput } from '@/store/entry-store';

export type FormValues = EntryInput;

const AUTOSAVE_DELAY_MS = 500;

export type CompleteResult =
  { status: 'completed' } | { status: 'incomplete'; missing: MissingItem[] };

type EntryEditSessionApi = {
  complete: (afterOverrides: Record<string, number>) => CompleteResult;
  completeAnyway: () => void;
};

const SessionContext = createContext<EntryEditSessionApi | null>(null);

export function useEntryEditSession(): EntryEditSessionApi {
  const session = use(SessionContext);
  if (!session) throw new Error('useEntryEditSession doit être appelé sous EntryEditSession.');
  return session;
}

export function EntryEditSession({ id, children }: { id: string; children: ReactNode }) {
  const [defaultValues] = useState(() => initialValues(id, findEntry(id)));
  const form = useForm<FormValues>({ defaultValues, mode: 'onChange' });
  const autosave = useAutosave(form);
  useSaveBeforeRemove(autosave);

  const [session] = useState<EntryEditSessionApi>(() => ({
    complete: (afterOverrides) => {
      form.setValue('emotions', reassess(form.getValues('emotions'), afterOverrides));
      autosave.current.save();
      const missing = missingItems(form.getValues());
      if (missing.length > 0) return { status: 'incomplete', missing };
      useEntryStore.getState().completeEntry(id);
      return { status: 'completed' };
    },
    completeAnyway: () => useEntryStore.getState().completeEntry(id),
  }));

  return (
    <FormProvider {...form}>
      <SessionContext value={session}>{children}</SessionContext>
    </FormProvider>
  );
}

type Autosave = { saveIfPending: () => void; save: () => void };

function useAutosave(form: UseFormReturn<FormValues>) {
  const ref = useRef<Autosave>({ saveIfPending: () => {}, save: () => {} });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;

    const save = () => {
      clearTimeout(timer);
      pending = false;
      saveValues(form.getValues());
    };
    const saveIfPending = () => {
      if (pending) save();
      else clearTimeout(timer);
    };
    ref.current = { saveIfPending, save };

    const subscription = form.watch(() => {
      pending = true;
      clearTimeout(timer);
      timer = setTimeout(saveIfPending, AUTOSAVE_DELAY_MS);
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveIfPending();
    });

    return () => {
      subscription.unsubscribe();
      appState.remove();
      saveIfPending();
    };
  }, [form]);

  return ref;
}

function useSaveBeforeRemove(autosave: RefObject<Autosave>) {
  const navigation = useNavigation();
  useEffect(() => {
    // 'beforeRemove' existe sur le navigateur parent mais n'est pas dans le typage générique.
    const parent = navigation as unknown as {
      addListener: (event: 'beforeRemove', callback: () => void) => () => void;
    };
    return parent.addListener('beforeRemove', () => autosave.current.saveIfPending());
  }, [navigation, autosave]);
}

function saveValues(values: FormValues) {
  const stored = findEntry(values.id);
  const situationEmpty = values.situation.trim() === '';
  if (situationEmpty && !stored) return;
  useEntryStore.getState().upsertEntry({
    ...values,
    situation: situationEmpty && stored ? stored.situation : values.situation,
    title: values.title?.trim() || undefined,
  });
}

const findEntry = (id: string) => selectEntryById(id)(useEntryStore.getState());

function initialValues(id: string, entry: Entry | undefined): FormValues {
  if (entry) {
    const { createdAt: _c, updatedAt: _u, completedAt: _d, ...values } = entry;
    return values;
  }
  return {
    id,
    situationDate: new Date().toISOString(),
    situation: '',
    title: '',
    automaticThoughts: [],
    emotions: [],
    questioning: '',
    realisticThoughts: [],
  };
}
