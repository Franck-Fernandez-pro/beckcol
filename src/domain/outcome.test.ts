import { reassess } from './outcome';

describe('reassess', () => {
  it('pré-remplit chaque émotion avec son intensité avant', () => {
    expect(reassess([{ id: 'e', label: 'Honte', before: 7 }], {})).toStrictEqual([
      { id: 'e', label: 'Honte', before: 7, after: 7 },
    ]);
  });

  it('garde la réévaluation déjà enregistrée', () => {
    expect(reassess([{ id: 'e', label: 'Honte', before: 7, after: 3 }], {})).toStrictEqual([
      { id: 'e', label: 'Honte', before: 7, after: 3 },
    ]);
  });

  it('prend la valeur choisie au curseur, émotion par émotion', () => {
    const emotions = [
      { id: 'e', label: 'Honte', before: 7, after: 3 },
      { id: 'f', label: 'Peur', before: 5 },
    ];

    expect(reassess(emotions, { e: 1 })).toStrictEqual([
      { id: 'e', label: 'Honte', before: 7, after: 1 },
      { id: 'f', label: 'Peur', before: 5, after: 5 },
    ]);
  });

  it('laisse sans valeur après une émotion jamais évaluée dont le curseur n’a pas bougé', () => {
    expect(reassess([{ id: 'e', label: 'Peur' }], {})).toStrictEqual([{ id: 'e', label: 'Peur' }]);
    expect(reassess([{ id: 'e', label: 'Peur' }], { e: 4 })).toStrictEqual([
      { id: 'e', label: 'Peur', after: 4 },
    ]);
  });
});
