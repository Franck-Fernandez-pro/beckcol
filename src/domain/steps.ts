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

export function stepNumber(step: Step): number {
  return STEPS.indexOf(step) + 1;
}

type StepContent = Pick<
  Entry,
  'situation' | 'automaticThoughts' | 'emotions' | 'questioning' | 'realisticThoughts'
>;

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

export type MissingItem = { message: string; step: Step };

export function missingItems(entry: StepContent): MissingItem[] {
  const items: MissingItem[] = [];
  if (!isStepFilled(entry, 'automatic-thoughts')) {
    items.push({ message: 'Aucune pensée automatique', step: 'automatic-thoughts' });
  }
  if (!isStepFilled(entry, 'emotions')) {
    const message = entry.emotions.length === 0 ? 'Aucune émotion' : 'Une émotion sans intensité';
    items.push({ message, step: 'emotions' });
  }
  if (!isStepFilled(entry, 'questioning')) {
    items.push({ message: 'Aucune mise en question', step: 'questioning' });
  }
  if (!isStepFilled(entry, 'realistic-thoughts')) {
    items.push({ message: 'Aucune pensée réaliste', step: 'realistic-thoughts' });
  }
  return items;
}

export function firstIncompleteStep(entry: StepContent): Step {
  return STEPS.find((step) => !isStepFilled(entry, step)) ?? 'outcome';
}
