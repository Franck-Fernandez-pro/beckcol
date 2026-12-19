import type { Emotion, Entry } from './entry';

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

const everyEmotion = (entry: StepContent, rated: (emotion: Emotion) => boolean) =>
  entry.emotions.length > 0 && entry.emotions.every(rated);

type StepRule = {
  isFilled: (entry: StepContent) => boolean;
  // Sans message, l'étape n'apparaît pas au récapitulatif : la Situation est obligatoire, et le Résultat l'ouvre.
  missingMessage?: (entry: StepContent) => string;
};

const STEP_RULES: Record<Step, StepRule> = {
  situation: {
    isFilled: (entry) => entry.situation.trim() !== '',
  },
  'automatic-thoughts': {
    isFilled: (entry) => entry.automaticThoughts.length > 0,
    missingMessage: () => 'Aucune pensée automatique',
  },
  emotions: {
    isFilled: (entry) => everyEmotion(entry, (emotion) => emotion.before !== undefined),
    missingMessage: (entry) =>
      entry.emotions.length === 0 ? 'Aucune émotion' : 'Une émotion sans intensité',
  },
  questioning: {
    isFilled: (entry) => (entry.questioning ?? '').trim() !== '',
    missingMessage: () => 'Aucune mise en question',
  },
  'realistic-thoughts': {
    isFilled: (entry) => entry.realisticThoughts.length > 0,
    missingMessage: () => 'Aucune pensée réaliste',
  },
  outcome: {
    isFilled: (entry) => everyEmotion(entry, (emotion) => emotion.after !== undefined),
  },
};

export function isStepFilled(entry: StepContent, step: Step): boolean {
  return STEP_RULES[step].isFilled(entry);
}

export type MissingItem = { message: string; step: Step };

export function missingItems(entry: StepContent): MissingItem[] {
  return STEPS.flatMap((step) => {
    const { isFilled, missingMessage } = STEP_RULES[step];
    return missingMessage && !isFilled(entry) ? [{ message: missingMessage(entry), step }] : [];
  });
}

export function firstIncompleteStep(entry: StepContent): Step {
  return STEPS.find((step) => !isStepFilled(entry, step)) ?? 'outcome';
}
