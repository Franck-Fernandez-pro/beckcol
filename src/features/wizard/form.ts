import type { Entry } from '@/domain/entry';
import { entrySchema } from '@/domain/schema';

export const formSchema = entrySchema.omit({ createdAt: true, updatedAt: true, completedAt: true });

export type FormValues = Omit<Entry, 'createdAt' | 'updatedAt' | 'completedAt'>;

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
