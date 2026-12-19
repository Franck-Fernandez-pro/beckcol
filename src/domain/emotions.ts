import type { Emotion, Entry } from './entry';

export const PREDEFINED_EMOTIONS = [
  'Tristesse',
  'Anxiété',
  'Peur',
  'Colère',
  'Honte',
  'Culpabilité',
  'Frustration',
  'Déception',
  'Jalousie',
  'Dégoût',
] as const;

const normalize = (label: string) => label.trim().toLocaleLowerCase('fr');

export function isSameEmotionLabel(a: string, b: string): boolean {
  return normalize(a) === normalize(b);
}

export function hasEmotion(emotions: Pick<Emotion, 'label'>[], label: string): boolean {
  return emotions.some((emotion) => isSameEmotionLabel(emotion.label, label));
}

export function customEmotions(entries: Pick<Entry, 'emotions'>[]): string[] {
  const found: string[] = [];
  const isKnown = (label: string) =>
    [...PREDEFINED_EMOTIONS, ...found].some((known) => isSameEmotionLabel(known, label));
  for (const { emotions } of entries) {
    for (const { label } of emotions) {
      const trimmed = label.trim();
      if (trimmed !== '' && !isKnown(trimmed)) found.push(trimmed);
    }
  }
  return found;
}
