import type { Entry } from './entry';
import { completedEntry, completedShortEntry, draftEntry } from './fixtures';
import { isStepFilled, STEPS } from './steps';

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
