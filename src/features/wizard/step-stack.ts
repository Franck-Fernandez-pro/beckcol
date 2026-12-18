import type { NavigationState } from 'expo-router';

import { STEPS } from '@/domain/steps';

type StepRoute = { key?: string; name: string; params?: object };

export type StepStack = Omit<NavigationState, 'routes'> & { routes: StepRoute[] };

export function buildStepStack(current: NavigationState, id: string, to: number): StepStack {
  const routes = STEPS.slice(0, to + 1).map(
    (step): StepRoute =>
      current.routes.find((route) => isStepRoute(route, id, step)) ?? {
        name: '[step]',
        params: { id, step },
      }
  );
  return { ...current, index: to, routes, stale: false };
}

export function holdsStepsUpTo(state: NavigationState | undefined, id: string, to: number) {
  return STEPS.slice(0, to + 1).every((step, position) => {
    const route = state?.routes[position];
    return route !== undefined && isStepRoute(route, id, step);
  });
}

function isStepRoute(route: StepRoute, id: string, step: string) {
  const params = route.params as { id?: string; step?: string } | undefined;
  return params?.id === id && params.step === step;
}
