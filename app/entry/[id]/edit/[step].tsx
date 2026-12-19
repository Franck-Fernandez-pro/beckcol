import { useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';

import { isStep, type Step } from '@/domain/steps';
import { EmotionsStep } from '@/features/wizard/emotions-step';
import { OutcomeStep } from '@/features/wizard/outcome-step';
import { QuestioningStep } from '@/features/wizard/questioning-step';
import { RealisticThoughtsStep } from '@/features/wizard/realistic-thoughts-step';
import { SituationStep } from '@/features/wizard/situation-step';
import { ThoughtList } from '@/features/wizard/thought-list';
import { WizardScreen } from '@/features/wizard/wizard-screen';

const STEP_CONTENT: Partial<Record<Step, ReactNode>> = {
  situation: <SituationStep />,
  'automatic-thoughts': <ThoughtList name="automaticThoughts" title="Pensées ajoutées" />,
  emotions: <EmotionsStep />,
  questioning: <QuestioningStep />,
  'realistic-thoughts': <RealisticThoughtsStep />,
};

export default function StepRoute() {
  const params = useLocalSearchParams<{ id: string; step: string }>();
  const step: Step = isStep(params.step) ? params.step : 'situation';

  if (step === 'outcome') return <OutcomeStep id={params.id} />;

  return (
    <WizardScreen id={params.id} step={step}>
      {STEP_CONTENT[step]}
    </WizardScreen>
  );
}
