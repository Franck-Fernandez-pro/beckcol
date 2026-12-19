import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FormProvider, useForm } from 'react-hook-form';

import type { Entry } from '@/domain/entry';
import { completedEntry, CUSTOM_EMOTIONS } from '@/domain/fixtures';
import { isStepFilled } from '@/domain/steps';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { EmotionsStep } from './emotions-step';
import { initialValues, type FormValues } from './form';
import { useAutosave } from './use-autosave';

jest.mock('expo-crypto', () => ({ randomUUID: () => 'emotion-id' }));

const saved = () => selectEntryById('new')(useEntryStore.getState());

const otherEntry: Entry = {
  ...completedEntry,
  id: 'other',
  emotions: CUSTOM_EMOTIONS.map((label, i) => ({ id: `other-em-${i}`, label, before: 4 })),
};

function Harness({ values }: { values: Partial<FormValues> }) {
  const form = useForm<FormValues>({
    defaultValues: { ...initialValues('new', undefined), situation: 'Réunion', ...values },
  });
  useAutosave(form);
  return (
    <FormProvider {...form}>
      <EmotionsStep />
    </FormProvider>
  );
}

async function renderStep(values: Partial<FormValues> = {}) {
  await render(<Harness values={values} />);
}

async function waitForAutosave() {
  await act(async () => jest.advanceTimersByTime(500));
}

const chip = (name: string) => screen.getByRole('checkbox', { name });

beforeEach(async () => {
  jest.useFakeTimers();
  await act(async () => useEntryStore.setState({ entries: [otherEntry] }));
});
afterEach(() => jest.useRealTimers());

describe('EmotionsStep', () => {
  it('ajoute l’émotion touchée sans intensité, et l’étape reste vide', async () => {
    await renderStep();

    await fireEvent.press(chip('Honte'));
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'emotion-id', label: 'Honte' }]);
    expect(saved()?.emotions[0]?.before).toBeUndefined();
    expect(isStepFilled(saved()!, 'emotions')).toBe(false);
    expect(screen.getByText('À évaluer')).toBeOnTheScreen();
  });

  it('passe la puce d’une émotion ajoutée à l’état sélectionné et inactif', async () => {
    await renderStep();

    await fireEvent.press(chip('Honte'));
    await fireEvent.press(chip('Honte'));
    await waitForAutosave();

    expect(chip('Honte')).toBeChecked();
    expect(chip('Honte')).toBeDisabled();
    expect(chip('Peur')).not.toBeChecked();
    expect(saved()?.emotions).toHaveLength(1);
  });

  it('propose les émotions prédéfinies, puis les émotions perso des autres entrées', async () => {
    await renderStep();

    expect(screen.getAllByRole('checkbox').map(accessibleName)).toEqual([
      'Tristesse',
      'Anxiété',
      'Peur',
      'Colère',
      'Honte',
      'Culpabilité',
      'Frustration',
      'Déception',
      'Jalousie',
      'Dégoût',
      'Solitude',
      'Impuissance',
    ]);
    expect(screen.getByRole('button', { name: 'Autre…' })).toBeOnTheScreen();
  });

  it('enregistre l’intensité choisie au slider', async () => {
    await renderStep();

    await fireEvent.press(chip('Honte'));
    await fireEvent(screen.getByLabelText('Intensité Honte'), 'valueChange', 7);
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'emotion-id', label: 'Honte', before: 7 }]);
    expect(isStepFilled(saved()!, 'emotions')).toBe(true);
    expect(screen.getByText('7')).toBeOnTheScreen();
    expect(screen.queryByText('À évaluer')).not.toBeOnTheScreen();
  });

  it('enregistre la valeur du milieu quand le curseur est relâché sans bouger', async () => {
    await renderStep({ emotions: [{ id: 'e1', label: 'Peur' }] });

    await fireEvent(screen.getByLabelText('Intensité Peur'), 'slidingComplete', 5);
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'e1', label: 'Peur', before: 5 }]);
  });

  it('retire une émotion par son ✕ et rend sa puce', async () => {
    await renderStep({
      emotions: [
        { id: 'e1', label: 'Honte', before: 7 },
        { id: 'e2', label: 'Anxiété' },
      ],
    });

    await fireEvent.press(screen.getByRole('button', { name: 'Retirer Honte' }));
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'e2', label: 'Anxiété' }]);
    expect(chip('Honte')).not.toBeChecked();
  });

  it('ajoute une émotion saisie via « Autre… »', async () => {
    await renderStep();

    await fireEvent.press(screen.getByRole('button', { name: 'Autre…' }));
    await fireEvent.changeText(screen.getByLabelText('Autre émotion'), '  Nostalgie ');
    await fireEvent(screen.getByLabelText('Autre émotion'), 'submitEditing');
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'emotion-id', label: 'Nostalgie' }]);
    expect(screen.queryByLabelText('Autre émotion')).not.toBeOnTheScreen();
  });

  it('n’ajoute pas deux fois une émotion saisie avec une autre casse', async () => {
    await renderStep({ emotions: [{ id: 'e1', label: 'Honte', before: 7 }] });

    await fireEvent.press(screen.getByRole('button', { name: 'Autre…' }));
    await fireEvent.changeText(screen.getByLabelText('Autre émotion'), ' honte ');
    await fireEvent(screen.getByLabelText('Autre émotion'), 'submitEditing');
    await fireEvent.press(chip('Peur'));
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([
      { id: 'e1', label: 'Honte', before: 7 },
      { id: 'emotion-id', label: 'Peur' },
    ]);
  });

  it('reprend le libellé de la puce quand la saisie correspond à une émotion proposée', async () => {
    await renderStep();

    await fireEvent.press(screen.getByRole('button', { name: 'Autre…' }));
    await fireEvent.changeText(screen.getByLabelText('Autre émotion'), 'solitude');
    await fireEvent(screen.getByLabelText('Autre émotion'), 'submitEditing');
    await waitForAutosave();

    expect(saved()?.emotions).toEqual([{ id: 'emotion-id', label: 'Solitude' }]);
    expect(chip('Solitude')).toBeChecked();
  });

  it('affiche la consigne tant qu’aucune émotion n’est ajoutée', async () => {
    await renderStep();

    expect(
      screen.getByText(
        'Choisis une ou plusieurs émotions ci-dessus. Tu pourras ensuite noter leur intensité.'
      )
    ).toBeOnTheScreen();

    await fireEvent.press(chip('Peur'));

    expect(screen.queryByText(/Choisis une ou plusieurs émotions/)).not.toBeOnTheScreen();
  });
});

const accessibleName = (element: { props: { accessibilityLabel?: string } }) =>
  element.props.accessibilityLabel;
