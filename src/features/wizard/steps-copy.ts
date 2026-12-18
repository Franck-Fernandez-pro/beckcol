import type { Step } from '@/domain/steps';

/** Titres et consignes des étapes (design/DESIGN.md › Formulaire). */
export const STEP_COPY: Record<Step, { title: string; instruction: string }> = {
  situation: {
    title: 'Situation',
    instruction:
      'L’événement précis, le fil d’idées ou la rêverie, ou les sensations physiques qui ont déclenché l’émotion.',
  },
  'automatic-thoughts': {
    title: 'Pensées automatiques',
    instruction:
      'Les pensées qui te sont venues sur le moment, telles quelles. Indique à quel point tu y crois.',
  },
  emotions: {
    title: 'Émotions',
    instruction: 'Quelles émotions as-tu ressenties ? Donne à chacune une intensité de 0 à 10.',
  },
  questioning: {
    title: 'Mise en question',
    instruction:
      'Examine tes pensées automatiques comme un enquêteur bienveillant. Les questions-guides peuvent t’aider.',
  },
  'realistic-thoughts': {
    title: 'Pensée réaliste',
    instruction:
      'Formule une pensée plus juste et nuancée, à partir de ta mise en question. Indique à quel point tu y crois.',
  },
  outcome: {
    title: 'Résultat',
    instruction:
      'Après ce travail, où en sont tes émotions ? Le curseur part de ta première évaluation.',
  },
};
