import { z } from 'zod';

const thoughtSchema = z.object({
  id: z.string(),
  text: z.string(),
  belief: z.number().min(0).max(100),
});

const emotionSchema = z.object({
  id: z.string(),
  label: z.string(),
  before: z.number().int().min(0).max(10).optional(),
  after: z.number().int().min(0).max(10).optional(),
});

/** Valide la forme d'une Entry (pas son statut ni sa complétude : seule la Situation compte pour enregistrer). */
export const entrySchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  situationDate: z.string(),
  situation: z.string(),
  automaticThoughts: z.array(thoughtSchema),
  emotions: z.array(emotionSchema),
  questioning: z.string().optional(),
  realisticThoughts: z.array(thoughtSchema),
  completedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
