import type { Entry } from './entry';

export const STEPS = [
  'situation',
  'automatic-thoughts',
  'emotions',
  'questioning',
  'realistic-thoughts',
  'outcome',
] as const;

export type Step = (typeof STEPS)[number];

export function isStep(value: unknown): value is Step {
  return typeof value === 'string' && (STEPS as readonly string[]).includes(value);
}

type StepContent = Pick<
  Entry,
  'situation' | 'automaticThoughts' | 'emotions' | 'questioning' | 'realisticThoughts'
>;

/** Règle « Étape vide » (design/DESIGN.md) : renvoie vrai si l'étape est renseignée. */
export function isStepFilled(entry: StepContent, step: Step): boolean {
  switch (step) {
    case 'situation':
      return entry.situation.trim() !== '';
    case 'automatic-thoughts':
      return entry.automaticThoughts.length > 0;
    case 'emotions':
      return entry.emotions.length > 0 && entry.emotions.every((e) => e.before !== undefined);
    case 'questioning':
      return (entry.questioning ?? '').trim() !== '';
    case 'realistic-thoughts':
      return entry.realisticThoughts.length > 0;
    case 'outcome':
      return entry.emotions.length > 0 && entry.emotions.every((e) => e.after !== undefined);
  }
}
