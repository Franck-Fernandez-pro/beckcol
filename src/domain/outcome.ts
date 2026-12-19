import type { Emotion } from './entry';

export function reassess(emotions: Emotion[], afterOverrides: Record<string, number>): Emotion[] {
  return emotions.map((emotion) => {
    const after = afterOverrides[emotion.id] ?? emotion.after ?? emotion.before;
    return after === undefined ? emotion : { ...emotion, after };
  });
}
