export type Thought = { id: string; text: string; belief: number };
export type Emotion = { id: string; label: string; before?: number; after?: number };

export type Entry = {
  id: string;
  title?: string;
  situationDate: string;
  situation: string;
  automaticThoughts: Thought[];
  emotions: Emotion[];
  questioning?: string;
  realisticThoughts: Thought[];
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};
