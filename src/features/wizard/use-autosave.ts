import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { UseFormReturn } from 'react-hook-form';

import { useEntryStore } from '@/store';

import type { FormValues } from './form';

const DELAY_MS = 500;

/**
 * Sauvegarde automatique : à chaque modification, écrit dans le store après un court délai,
 * seulement si la situation (trimmée) est non vide. Écrit aussi sans attendre quand l'écran
 * se ferme ou que l'app passe en arrière-plan, pour ne rien perdre. Renvoie `flush` pour écrire
 * avant que l'écran ne se retire (Home affiche alors déjà l'entrée).
 */
export function useAutosave(form: UseFormReturn<FormValues>, delay = DELAY_MS) {
  const flushRef = useRef<() => void>(() => {});

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;

    const flush = () => {
      clearTimeout(timer);
      if (!pending) return;
      pending = false;
      const values = form.getValues();
      if (values.situation.trim() === '') return;
      useEntryStore.getState().upsertEntry({ ...values, title: values.title?.trim() || undefined });
    };

    flushRef.current = flush;

    const subscription = form.watch(() => {
      pending = true;
      clearTimeout(timer);
      timer = setTimeout(flush, delay);
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });

    return () => {
      subscription.unsubscribe();
      appState.remove();
      flush();
    };
  }, [form, delay]);

  return useCallback(() => flushRef.current(), []);
}
