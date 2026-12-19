import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FormProvider, useForm } from 'react-hook-form';

import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { initialValues, type FormValues } from './form';
import { QuestioningStep } from './questioning-step';
import { useAutosave } from './use-autosave';

const GUIDE_QUESTIONS_FROM_SPEC = [
  'Quelle est la probabilité que cette pensée soit vraie ? Qu’elle soit fausse ?',
  'Existe-t-il une autre explication ?',
  'Que peut-il arriver de pire, et pourrais-je y faire face ? De mieux ? Qu’est-ce qui est le plus réaliste ?',
  'Que pourrais-je faire concrètement dans ce cas ?',
  'Est-ce que je confonds ce que je crois et ce qui est un fait ?',
  'Est-ce que je conclus sans avoir de preuve ?',
  'Est-ce que j’anticipe des événements qui ne sont pas arrivés ?',
  'Que changerait le fait de modifier ma pensée ?',
  'Que dirais-je à un proche qui vivrait cette situation avec cette pensée ?',
] as const;

const saved = () => selectEntryById('new')(useEntryStore.getState());

function Harness({ children }: { children: React.ReactNode }) {
  const form = useForm<FormValues>({
    defaultValues: { ...initialValues('new', undefined), situation: 'Réunion' },
  });
  useAutosave(form);
  return <FormProvider {...form}>{children}</FormProvider>;
}

async function renderStep() {
  await render(
    <Harness>
      <QuestioningStep />
    </Harness>
  );
}

beforeEach(async () => {
  jest.useFakeTimers();
  await act(async () => useEntryStore.setState({ entries: [] }));
});
afterEach(() => jest.useRealTimers());

describe('QuestioningStep', () => {
  it('enregistre la mise en question saisie', async () => {
    await renderStep();

    await fireEvent.changeText(
      screen.getByLabelText('Mise en question'),
      'Il a pointé deux sections précises, pas tout le rapport.'
    );
    await act(async () => jest.advanceTimersByTime(500));

    expect(saved()?.questioning).toBe('Il a pointé deux sections précises, pas tout le rapport.');
  });

  it('replie l’aide-mémoire par défaut, avec le nombre de questions-guides', async () => {
    await renderStep();

    const trigger = screen.getByRole('button', { name: /Questions-guides/ });
    expect(trigger).toHaveAccessibleName('Questions-guides 9');
    expect(trigger).not.toBeExpanded();
    expect(screen.queryByText(GUIDE_QUESTIONS_FROM_SPEC[0])).not.toBeOnTheScreen();
  });

  it('déplie les 9 questions-guides numérotées, dans l’ordre, puis les replie', async () => {
    await renderStep();
    const trigger = screen.getByRole('button', { name: /Questions-guides/ });

    await fireEvent.press(trigger);

    expect(trigger).toBeExpanded();
    const questions = screen.getAllByText(/\?$/).map((node) => node.props.children);
    expect(questions).toEqual(GUIDE_QUESTIONS_FROM_SPEC);
    expect(screen.getByText('1.')).toBeOnTheScreen();
    expect(screen.getByText('9.')).toBeOnTheScreen();

    await fireEvent.press(trigger);

    expect(trigger).not.toBeExpanded();
    expect(screen.queryByText(GUIDE_QUESTIONS_FROM_SPEC[0])).not.toBeOnTheScreen();
  });
});
