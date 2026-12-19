import { router, useNavigation } from 'expo-router';

import { STEPS, type Step } from '@/domain/steps';

import { buildStepStack, holdsStepsUpTo } from './step-stack';

export function useStepNavigation(id: string, step: Step) {
  const navigation = useNavigation();
  const index = STEPS.indexOf(step);

  const stackIsConsistent = () => holdsStepsUpTo(navigation.getState(), id, index);

  function rebuildStack(to: number) {
    const state = navigation.getState();
    if (!state) return;
    // Le routeur attribue une clé aux nouvelles routes, mais le typage de reset l'exige déjà.
    navigation.reset(buildStepStack(state, id, to) as Parameters<typeof navigation.reset>[0]);
  }

  function repairStack() {
    // Une étape montée sous l'écran affiché peut lire l'état d'avant la reconstruction et la défaire.
    if (navigation.isFocused() && !stackIsConsistent()) rebuildStack(index);
  }

  function goTo(target: Step) {
    const to = STEPS.indexOf(target);
    if (to === index) return;
    if (stackIsConsistent() && to === index + 1) router.push(`/entry/${id}/edit/${target}`);
    else if (stackIsConsistent() && to === index - 1) navigation.goBack();
    else rebuildStack(to);
  }

  const close = () => navigation.getParent()?.goBack();

  // Revient au Détail s'il est sous le wizard, sinon le met à la place du wizard.
  const closeToDetail = () => router.dismissTo(`/entry/${id}`);

  return { goTo, close, closeToDetail, repairStack };
}
