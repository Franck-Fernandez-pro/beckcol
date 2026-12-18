import {
  isActionHandled,
  StackRouter,
  type NavigationState,
  type StackNavigationState,
} from 'expo-router';

import { buildStepStack, holdsStepsUpTo } from './step-stack';

type StackState = StackNavigationState<Record<string, object | undefined>>;

const deepLinked: StackState = {
  key: 'navigator:0-1',
  routeKeySeq: 1,
  index: 0,
  routeNames: ['[step]'],
  routes: [
    { key: '[step]:0-1-0', name: '[step]', params: { id: 'seed-1', step: 'automatic-thoughts' } },
  ],
  type: 'stack',
  stale: false,
};

function reset(state: StackState, payload: ReturnType<typeof buildStepStack>) {
  const result = StackRouter({}).getStateForAction(
    state,
    { type: 'RESET', payload } as Parameters<
      ReturnType<typeof StackRouter>['getStateForAction']
    >[1],
    { routeNames: ['[step]'], routeGetIdList: {} }
  );
  if (!isActionHandled(result)) throw new Error('RESET non traité par le Stack');
  return result.state;
}

const steps = (state: NavigationState) =>
  state.routes.map((route) => (route.params as { step: string }).step);

describe('buildStepStack', () => {
  it('construit les étapes 1…N sous une étape ouverte par lien profond', () => {
    const next = reset(deepLinked, buildStepStack(deepLinked, 'seed-1', 1));

    expect(steps(next)).toEqual(['situation', 'automatic-thoughts']);
    expect(next.index).toBe(1);
  });

  it('garde la clé de l’étape affichée, pour ne pas la remonter', () => {
    const next = reset(deepLinked, buildStepStack(deepLinked, 'seed-1', 1));

    expect(next.routes[1]!.key).toBe('[step]:0-1-0');
    expect(next.routes[0]!.key).not.toBe('[step]:0-1-0');
  });

  it('saute vers une étape plus loin en gardant celles déjà dans la pile', () => {
    const next = reset(deepLinked, buildStepStack(deepLinked, 'seed-1', 3));

    expect(steps(next)).toEqual(['situation', 'automatic-thoughts', 'emotions', 'questioning']);
    expect(next.index).toBe(3);
    expect(new Set(next.routes.map((route) => route.key)).size).toBe(4);
  });
});

describe('holdsStepsUpTo', () => {
  it('signale qu’il manque les étapes précédentes après un lien profond', () => {
    expect(holdsStepsUpTo(deepLinked, 'seed-1', 1)).toBe(false);
  });

  it('accepte la pile reconstruite, y compris depuis une étape qui n’est pas en haut', () => {
    const next = reset(deepLinked, buildStepStack(deepLinked, 'seed-1', 1));

    expect(holdsStepsUpTo(next, 'seed-1', 1)).toBe(true);
    expect(holdsStepsUpTo(next, 'seed-1', 0)).toBe(true);
  });

  it('refuse une pile d’une autre entrée', () => {
    const next = reset(deepLinked, buildStepStack(deepLinked, 'seed-1', 1));

    expect(holdsStepsUpTo(next, 'seed-2', 0)).toBe(false);
  });
});
