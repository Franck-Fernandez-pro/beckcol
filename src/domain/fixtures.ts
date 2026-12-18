import type { Entry } from './entry';

// Heure locale (mois 0-11) : l'affichage correspond aux captures quel que soit le fuseau de l'appareil.
const local = (month: number, day: number, hour: number, minute: number) =>
  new Date(2026, month, day, hour, minute).toISOString();

/** Données d'exemple de design/DESIGN.md (§ Données d'exemple), pour les tests et le seed de dev. */
export const CUSTOM_EMOTIONS = ['Solitude', 'Impuissance'];

export const completedEntry: Entry = {
  id: 'seed-1',
  title: 'Critique du rapport en réunion',
  situationDate: local(11, 14, 18, 30),
  situation: 'Réunion d’équipe : mon responsable a critiqué mon rapport devant tout le monde.',
  automaticThoughts: [
    { id: 'seed-1-at-1', text: 'Je ne suis pas à la hauteur', belief: 80 },
    { id: 'seed-1-at-2', text: 'Tout le monde va me juger', belief: 70 },
  ],
  emotions: [
    { id: 'seed-1-em-1', label: 'Honte', before: 7, after: 3 },
    { id: 'seed-1-em-2', label: 'Anxiété', before: 6, after: 2 },
  ],
  questioning:
    'Il a pointé deux sections précises, pas tout le rapport. Personne ne m’en a reparlé après la réunion.',
  realisticThoughts: [
    { id: 'seed-1-rt-1', text: 'La critique porte sur un rapport, pas sur ma valeur', belief: 70 },
    { id: 'seed-1-rt-2', text: 'J’ai déjà rendu des rapports bien reçus', belief: 85 },
  ],
  completedAt: '2026-12-14T20:00:00.000Z',
  createdAt: '2026-12-14T18:35:00.000Z',
  updatedAt: '2026-12-14T20:00:00.000Z',
};

export const draftEntry: Entry = {
  id: 'seed-2',
  title: 'Message de ma sœur resté sans réponse depuis hier',
  situationDate: local(11, 15, 21, 40),
  situation: 'Ma sœur ne m’a pas répondu depuis hier soir.',
  automaticThoughts: [{ id: 'seed-2-at-1', text: 'Elle m’en veut pour quelque chose', belief: 75 }],
  emotions: [{ id: 'seed-2-em-1', label: 'Tristesse', before: 6 }],
  realisticThoughts: [],
  createdAt: '2026-12-15T21:45:00.000Z',
  updatedAt: '2026-12-15T21:45:00.000Z',
};

export const completedShortEntry: Entry = {
  id: 'seed-3',
  title: 'Réveillé·e à 4 h, impossible de me rendormir en pensant au déménagement.',
  situationDate: local(11, 12, 4, 10),
  situation: 'Réveillé·e à 4 h, impossible de me rendormir en pensant au déménagement.',
  automaticThoughts: [],
  emotions: [],
  realisticThoughts: [],
  completedAt: '2026-12-12T09:00:00.000Z',
  createdAt: '2026-12-12T04:20:00.000Z',
  updatedAt: '2026-12-12T09:00:00.000Z',
};

export const SEED_ENTRIES: Entry[] = [completedEntry, draftEntry, completedShortEntry];
