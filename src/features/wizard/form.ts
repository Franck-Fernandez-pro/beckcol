import type { Entry } from '@/domain/entry';
import { entrySchema } from '@/domain/schema';

/** Valeurs du formulaire : tout sauf les champs que le store gère (horodatages, completedAt). */
export const formSchema = entrySchema.omit({ createdAt: true, updatedAt: true, completedAt: true });

export type FormValues = Omit<Entry, 'createdAt' | 'updatedAt' | 'completedAt'>;

/** Valeurs initiales : celles de l'entrée enregistrée, ou une entrée vide datée de maintenant. */
export function initialValues(id: string, entry: Entry | undefined): FormValues {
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
