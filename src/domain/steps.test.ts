import type { Entry } from './entry';
import { completedEntry, completedShortEntry, draftEntry } from './fixtures';
import { firstIncompleteStep, isStepFilled, missingItems, stepNumber, STEPS } from './steps';

const empty: Entry = { ...completedShortEntry, situation: '', completedAt: undefined };

describe('STEPS', () => {
  it('liste les six étapes dans l’ordre', () => {
    expect(STEPS).toEqual([
      'situation',
      'automatic-thoughts',
      'emotions',
      'questioning',
      'realistic-thoughts',
      'outcome',
    ]);
  });
});

describe('stepNumber', () => {
  it('numérote les étapes de 1 à 6, comme l’interface', () => {
    expect(stepNumber('situation')).toBe(1);
    expect(stepNumber('questioning')).toBe(4);
    expect(stepNumber('outcome')).toBe(6);
  });
});

describe('isStepFilled', () => {
  it('situation : vide ou espaces = vide', () => {
    expect(isStepFilled(empty, 'situation')).toBe(false);
    expect(isStepFilled({ ...empty, situation: '  \n ' }, 'situation')).toBe(false);
    expect(isStepFilled(draftEntry, 'situation')).toBe(true);
  });

  it('automatic-thoughts : au moins une pensée', () => {
    expect(isStepFilled(empty, 'automatic-thoughts')).toBe(false);
    expect(isStepFilled(draftEntry, 'automatic-thoughts')).toBe(true);
  });

  it('emotions : au moins une émotion, toutes notées avant', () => {
    expect(isStepFilled(empty, 'emotions')).toBe(false);
    expect(isStepFilled({ ...empty, emotions: [{ id: 'e', label: 'Peur' }] }, 'emotions')).toBe(
      false
    );
    expect(
      isStepFilled(
        {
          ...empty,
          emotions: [
            { id: 'e', label: 'Peur', before: 0 },
            { id: 'f', label: 'Honte' },
          ],
        },
        'emotions'
      )
    ).toBe(false);
    expect(
      isStepFilled({ ...empty, emotions: [{ id: 'e', label: 'Peur', before: 0 }] }, 'emotions')
    ).toBe(true);
  });

  it('questioning : texte non vide', () => {
    expect(isStepFilled(empty, 'questioning')).toBe(false);
    expect(isStepFilled({ ...empty, questioning: '   ' }, 'questioning')).toBe(false);
    expect(isStepFilled(completedEntry, 'questioning')).toBe(true);
  });

  it('realistic-thoughts : au moins une pensée', () => {
    expect(isStepFilled(draftEntry, 'realistic-thoughts')).toBe(false);
    expect(isStepFilled(completedEntry, 'realistic-thoughts')).toBe(true);
  });

  it('outcome : au moins une émotion, toutes réévaluées', () => {
    expect(isStepFilled(empty, 'outcome')).toBe(false);
    expect(isStepFilled(draftEntry, 'outcome')).toBe(false);
    expect(isStepFilled(completedEntry, 'outcome')).toBe(true);
    expect(
      isStepFilled(
        { ...empty, emotions: [{ id: 'e', label: 'Peur', before: 4, after: 0 }] },
        'outcome'
      )
    ).toBe(true);
  });
});

describe('missingItems', () => {
  it('liste dans l’ordre les étapes vides après la Situation, obligatoire, mise en question comprise', () => {
    expect(missingItems(completedShortEntry)).toEqual([
      { message: 'Aucune pensée automatique', step: 'automatic-thoughts' },
      { message: 'Aucune émotion', step: 'emotions' },
      { message: 'Aucune mise en question', step: 'questioning' },
      { message: 'Aucune pensée réaliste', step: 'realistic-thoughts' },
    ]);
  });

  it('signale une émotion sans intensité', () => {
    expect(
      missingItems({
        ...completedEntry,
        emotions: [
          { id: 'e', label: 'Peur', before: 3, after: 1 },
          { id: 'f', label: 'Honte', before: undefined },
        ],
      })
    ).toEqual([{ message: 'Une émotion sans intensité', step: 'emotions' }]);
  });

  it('ne liste jamais le résultat, même sans aucune réévaluation', () => {
    expect(missingItems(draftEntry)).toEqual([
      { message: 'Aucune mise en question', step: 'questioning' },
      { message: 'Aucune pensée réaliste', step: 'realistic-thoughts' },
    ]);
    expect(
      missingItems({ ...completedEntry, emotions: [{ id: 'e', label: 'Peur', before: 4 }] })
    ).toEqual([]);
  });

  it('est vide pour une entrée remplie', () => {
    expect(missingItems(completedEntry)).toEqual([]);
  });
});

describe('firstIncompleteStep', () => {
  it('renvoie la première étape vide dans l’ordre des étapes', () => {
    expect(firstIncompleteStep(draftEntry)).toBe('questioning');
    expect(firstIncompleteStep(completedShortEntry)).toBe('automatic-thoughts');
    expect(firstIncompleteStep(empty)).toBe('situation');
  });

  it('renvoie le résultat quand seules les réévaluations manquent', () => {
    expect(
      firstIncompleteStep({ ...completedEntry, emotions: [{ id: 'e', label: 'Peur', before: 4 }] })
    ).toBe('outcome');
  });

  it('se replie sur le résultat quand aucune étape n’est vide', () => {
    expect(firstIncompleteStep(completedEntry)).toBe('outcome');
  });
});
