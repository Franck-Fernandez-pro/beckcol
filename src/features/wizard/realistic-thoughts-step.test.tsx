import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FormProvider, useForm } from 'react-hook-form';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { initialValues, type FormValues } from './form';
import { RealisticThoughtsStep } from './realistic-thoughts-step';
import { useAutosave } from './use-autosave';

jest.mock('expo-crypto', () => ({ randomUUID: () => 'thought-id' }));

const saved = () => selectEntryById('new')(useEntryStore.getState());

function Harness({ values }: { values: Partial<FormValues> }) {
  const form = useForm<FormValues>({
    defaultValues: { ...initialValues('new', undefined), situation: 'Réunion', ...values },
  });
  useAutosave(form);
  return (
    <GestureHandlerRootView>
      <FormProvider {...form}>
        <RealisticThoughtsStep />
      </FormProvider>
    </GestureHandlerRootView>
  );
}

const renderStep = (values: Partial<FormValues> = {}) => render(<Harness values={values} />);

const reminder = () => screen.getByRole('button', { name: 'Mes pensées automatiques' });

beforeEach(async () => {
  jest.useFakeTimers();
  await act(async () => useEntryStore.setState({ entries: [] }));
});
afterEach(() => jest.useRealTimers());

describe('RealisticThoughtsStep', () => {
  it('rappelle les pensées automatiques avec leur conviction, bandeau déplié', async () => {
    await renderStep({ automaticThoughts: [first, second] });

    expect(reminder()).toBeExpanded();
    expect(screen.getByText(first.text)).toBeOnTheScreen();
    expect(screen.getByText('80 %')).toBeOnTheScreen();
    expect(screen.getByText(second.text)).toBeOnTheScreen();
    expect(screen.getByText('70 %')).toBeOnTheScreen();
  });

  it('replie et déplie le bandeau', async () => {
    await renderStep({ automaticThoughts: [first] });

    await fireEvent.press(reminder());

    expect(reminder()).not.toBeExpanded();
    expect(screen.queryByText(first.text)).not.toBeOnTheScreen();

    await fireEvent.press(reminder());

    expect(reminder()).toBeExpanded();
    expect(screen.getByText(first.text)).toBeOnTheScreen();
  });

  it('masque le bandeau quand l’entrée n’a pas de pensée automatique', async () => {
    await renderStep();

    expect(screen.queryByText('Mes pensées automatiques')).not.toBeOnTheScreen();
  });

  it('ajoute une pensée réaliste sans toucher aux pensées automatiques', async () => {
    await renderStep({ automaticThoughts: [first, second] });

    await fireEvent.changeText(
      screen.getByLabelText('Nouvelle pensée'),
      'La critique porte sur un rapport, pas sur ma valeur'
    );
    await fireEvent(screen.getByLabelText('Conviction de la nouvelle pensée'), 'valueChange', 70);
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await act(async () => jest.advanceTimersByTime(500));

    expect(saved()?.realisticThoughts).toEqual([
      { id: 'thought-id', text: 'La critique porte sur un rapport, pas sur ma valeur', belief: 70 },
    ]);
    expect(saved()?.automaticThoughts).toEqual([first, second]);
    expect(
      screen.getByRole('heading', { name: 'Pensées réalistes ajoutées · 1' })
    ).toBeOnTheScreen();
  });
});

const first = { id: 't1', text: 'Je ne suis pas à la hauteur', belief: 80 };
const second = { id: 't2', text: 'Tout le monde va me juger', belief: 70 };
