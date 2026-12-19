import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FormProvider, useForm } from 'react-hook-form';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { initialValues, type FormValues } from './form';
import { ThoughtList } from './thought-list';
import { useAutosave } from './use-autosave';

jest.mock('expo-crypto', () => ({ randomUUID: () => 'thought-id' }));

const saved = () => selectEntryById('new')(useEntryStore.getState());

function Harness({ children, values }: { children: React.ReactNode; values: Partial<FormValues> }) {
  const form = useForm<FormValues>({
    defaultValues: { ...initialValues('new', undefined), situation: 'Réunion', ...values },
  });
  useAutosave(form);
  return (
    <GestureHandlerRootView>
      <FormProvider {...form}>{children}</FormProvider>
    </GestureHandlerRootView>
  );
}

async function renderList(values: Partial<FormValues> = {}) {
  await render(
    <Harness values={values}>
      <ThoughtList name="automaticThoughts" title="Pensées ajoutées" />
    </Harness>
  );
}

async function waitForAutosave() {
  await act(async () => jest.advanceTimersByTime(500));
}

beforeEach(async () => {
  jest.useFakeTimers();
  await act(async () => useEntryStore.setState({ entries: [] }));
});
afterEach(() => jest.useRealTimers());

describe('ThoughtList', () => {
  it('ajoute une pensée avec sa conviction et l’enregistre', async () => {
    await renderList();

    await fireEvent.changeText(
      screen.getByPlaceholderText('Ex. « Je ne suis pas à la hauteur »'),
      '  Je ne suis pas à la hauteur '
    );
    await fireEvent(screen.getByLabelText('Conviction de la nouvelle pensée'), 'valueChange', 80);
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await waitForAutosave();

    expect(saved()?.automaticThoughts).toEqual([
      { id: 'thought-id', text: 'Je ne suis pas à la hauteur', belief: 80 },
    ]);
  });

  it.each(['', '   '])('désactive « Ajouter » quand le texte est vide (%j)', async (text) => {
    await renderList();

    await fireEvent.changeText(screen.getByLabelText('Nouvelle pensée'), text);

    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeDisabled();
  });

  it('remet la saisie à zéro après l’ajout', async () => {
    await renderList();

    await fireEvent.changeText(screen.getByLabelText('Nouvelle pensée'), 'Pensée');
    await fireEvent(screen.getByLabelText('Conviction de la nouvelle pensée'), 'valueChange', 80);
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter' }));

    expect(screen.getByLabelText('Nouvelle pensée')).toHaveDisplayValue('');
    expect(screen.getByText('50 %')).toBeOnTheScreen();
  });

  it('liste les pensées dans l’ordre de saisie sous « <titre> · N »', async () => {
    await renderList({ automaticThoughts: [first, second] });

    expect(screen.getByRole('heading', { name: 'Pensées ajoutées · 2' })).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /^Pensée/ }).map(accessibleName)).toEqual([
      'Pensée : Je ne suis pas à la hauteur',
      'Pensée : Tout le monde va me juger',
    ]);
    expect(screen.getByText('80 %')).toBeOnTheScreen();
    expect(screen.getByText('70 %')).toBeOnTheScreen();
  });

  it('enregistre la modification du texte et de la conviction d’une pensée', async () => {
    await renderList({ automaticThoughts: [first, second] });

    await fireEvent.press(screen.getByText(first.text));
    await fireEvent.changeText(screen.getByDisplayValue(first.text), 'Je suis nul');
    await fireEvent(screen.getAllByLabelText('Conviction')[1]!, 'valueChange', 35);
    await waitForAutosave();

    expect(saved()?.automaticThoughts).toEqual([
      { ...first, text: 'Je suis nul' },
      { ...second, belief: 35 },
    ]);
    expect(screen.getByText('35 %')).toBeOnTheScreen();
  });

  it('supprime une pensée par son action « Supprimer » et l’enregistre', async () => {
    await renderList({ automaticThoughts: [first, second] });

    await fireEvent(screen.getByLabelText(`Pensée : ${second.text}`), 'accessibilityAction', {
      nativeEvent: { actionName: 'delete' },
    });
    await waitForAutosave();

    expect(saved()?.automaticThoughts).toEqual([first]);
    expect(screen.getByRole('heading', { name: 'Pensées ajoutées · 1' })).toBeOnTheScreen();
  });

  it('propose un exemple de pensée réaliste, pas de pensée automatique', async () => {
    await render(
      <Harness values={{}}>
        <ThoughtList name="realisticThoughts" title="Pensées réalistes ajoutées" />
      </Harness>
    );

    expect(screen.getByLabelText('Nouvelle pensée')).toHaveProp(
      'placeholder',
      'Ex. « J’ai déjà rendu des rapports bien reçus »'
    );
  });

  it('se branche sur les pensées réalistes avec son propre titre', async () => {
    await render(
      <Harness values={{ automaticThoughts: [first] }}>
        <ThoughtList name="realisticThoughts" title="Pensées réalistes ajoutées" />
      </Harness>
    );

    await fireEvent.changeText(
      screen.getByLabelText('Nouvelle pensée'),
      'Une critique, pas un verdict'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await waitForAutosave();

    expect(saved()?.realisticThoughts).toEqual([
      { id: 'thought-id', text: 'Une critique, pas un verdict', belief: 50 },
    ]);
    expect(saved()?.automaticThoughts).toEqual([first]);
    expect(
      screen.getByRole('heading', { name: 'Pensées réalistes ajoutées · 1' })
    ).toBeOnTheScreen();
  });

  it('n’affiche pas la liste tant qu’aucune pensée n’est ajoutée', async () => {
    await renderList();

    expect(screen.queryByText(/Pensées ajoutées/)).not.toBeOnTheScreen();
  });
});

const accessibleName = (element: { props: { accessibilityLabel?: string } }) =>
  element.props.accessibilityLabel;

const first = { id: 't1', text: 'Je ne suis pas à la hauteur', belief: 80 };
const second = { id: 't2', text: 'Tout le monde va me juger', belief: 70 };
