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

export function hasEmotion(emotions: Pick<Emotion, 'label'>[], label: string): boolean {
  const wanted = normalize(label);
  return emotions.some((emotion) => normalize(emotion.label) === wanted);
}

export function customEmotions(entries: Pick<Entry, 'emotions'>[]): string[] {
  const known = PREDEFINED_EMOTIONS.map((label) => ({ label }));
  const found: { label: string }[] = [];
  for (const { emotions } of entries) {
    for (const { label } of emotions) {
      const trimmed = label.trim();
      if (trimmed === '' || hasEmotion(known, trimmed) || hasEmotion(found, trimmed)) continue;
      found.push({ label: trimmed });
    }
  }
  return found.map(({ label }) => label);
}
