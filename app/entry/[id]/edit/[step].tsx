import { useLocalSearchParams } from 'expo-router';

import { isStep, type Step } from '@/domain/steps';
import { SituationStep } from '@/features/wizard/situation-step';
import { WizardScreen } from '@/features/wizard/wizard-screen';

export default function StepRoute() {
  const params = useLocalSearchParams<{ id: string; step: string }>();
  // Un slug inconnu retombe sur la Situation.
  const step: Step = isStep(params.step) ? params.step : 'situation';

  return (
    <WizardScreen id={params.id} step={step}>
      {step === 'situation' ? <SituationStep /> : undefined}
    </WizardScreen>
  );
}
