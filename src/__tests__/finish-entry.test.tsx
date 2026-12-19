import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { completedEntry, draftEntry } from '@/domain/fixtures';
import { groupEntries } from '@/domain/group-entries';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import Home from '../../app/index';
import StepRoute from '../../app/entry/[id]/edit/[step]';
import EditLayout from '../../app/entry/[id]/edit/_layout';

let mockUuid = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `uuid-${++mockUuid}` }));

function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      <PortalHost />
    </GestureHandlerRootView>
  );
}

const renderApp = () =>
  renderRouter({
    _layout: RootLayout,
    index: Home,
    'entry/[id]/edit/_layout': EditLayout,
    'entry/[id]/edit/[step]': StepRoute,
  });

const saved = (id: string) => selectEntryById(id)(useEntryStore.getState());
const completedIds = () =>
  groupEntries(useEntryStore.getState().entries).completed.map((e) => e.id);
const draftIds = () => groupEntries(useEntryStore.getState().entries).drafts.map((e) => e.id);

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const pressNext = () => press('Suivant');
const closeWizard = () => press('Fermer');
const goToStep = (n: number) => press(`Étape ${n} sur 6`);
const recapTitle = 'Il manque encore quelques éléments';
const recapRows = () => screen.getAllByRole('button', { name: / · Étape \d$/ });
// Le dialogue est rendu dans le PortalHost, après l'en-tête et son ✕ « Fermer ».
const closeRecap = () => fireEvent.press(screen.getAllByRole('button', { name: 'Fermer' }).at(-1)!);

async function addThought(text: string) {
  await fireEvent.changeText(screen.getByLabelText('Nouvelle pensée'), text);
  await press('Ajouter');
}

async function startEntry(situation: string) {
  await press('Nouvelle entrée');
  await fireEvent.changeText(screen.getByLabelText('Situation'), situation);
}

beforeEach(async () => {
  mockUuid = 0;
  await act(async () => useEntryStore.setState({ entries: [] }));
});

describe('Terminer une entrée', () => {
  it('reprend un brouillon, le remplit et le termine : il passe dans « Terminées »', async () => {
    const app = await renderApp();

    await startEntry('Réunion tendue');
    await closeWizard();
    expect(draftIds()).toEqual(['uuid-1']);

    await fireEvent.press(screen.getByText('Réunion tendue'));
    expect(app.getPathname()).toBe('/entry/uuid-1/edit/automatic-thoughts');

    await addThought('Je ne suis pas à la hauteur');
    await pressNext();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Honte' }));
    await fireEvent(screen.getByLabelText('Intensité Honte'), 'valueChange', 7);
    await pressNext();
    await fireEvent.changeText(screen.getByLabelText('Mise en question'), 'Deux sections précises');
    await pressNext();
    await addThought('La critique porte sur le rapport');
    await pressNext();

    expect(screen.getByRole('heading', { name: 'Résultat' })).toBeOnTheScreen();
    expect(screen.getByText('Avant 7')).toBeOnTheScreen();
    await fireEvent(screen.getByLabelText('Intensité après Honte'), 'valueChange', 3);
    await press('Terminer');

    expect(app.getPathname()).toBe('/');
    expect(completedIds()).toEqual(['uuid-1']);
    expect(saved('uuid-1')?.emotions).toEqual([
      expect.objectContaining({ label: 'Honte', before: 7, after: 3 }),
    ]);
    expect(screen.getByText('Terminées')).toBeOnTheScreen();
  });

  it('termine quand même une entrée réduite à sa Situation, après le récapitulatif', async () => {
    const app = await renderApp();

    await startEntry('Réveillé·e à 4 h');
    await goToStep(6);
    expect(screen.getByText('Aucune émotion notée')).toBeOnTheScreen();

    await press('Terminer');

    expect(screen.getByText(recapTitle)).toBeOnTheScreen();
    expect(recapRows().map((row) => row.props.accessibilityLabel)).toEqual([
      'Aucune pensée automatique · Étape 2',
      'Aucune émotion · Étape 3',
      'Aucune mise en question · Étape 4',
      'Aucune pensée réaliste · Étape 5',
    ]);

    await press('Terminer quand même');

    expect(app.getPathname()).toBe('/');
    expect(completedIds()).toEqual(['uuid-1']);
  });

  it('« Fermer » dans le récapitulatif garde le brouillon, avec ses valeurs après', async () => {
    await act(async () => useEntryStore.setState({ entries: [draftEntry] }));
    const app = await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));
    await goToStep(6);
    await press('Terminer');
    await closeRecap();

    expect(screen.queryByText(recapTitle)).not.toBeOnTheScreen();
    expect(app.getPathname()).toBe('/entry/seed-2/edit/outcome');
    expect(saved('seed-2')?.completedAt).toBeUndefined();
    expect(saved('seed-2')?.emotions).toEqual([
      expect.objectContaining({ label: 'Tristesse', before: 6, after: 6 }),
    ]);

    await closeWizard();

    expect(draftIds()).toEqual(['seed-2']);
    expect(saved('seed-2')?.emotions[0]?.after).toBe(6);
  });

  it('une ligne du récapitulatif ouvre son étape, sans terminer l’entrée', async () => {
    await act(async () => useEntryStore.setState({ entries: [draftEntry] }));
    const app = await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));
    await goToStep(6);
    await press('Terminer');
    await press('Aucune pensée réaliste · Étape 5');

    expect(screen.queryByText(recapTitle)).not.toBeOnTheScreen();
    expect(app.getPathname()).toBe('/entry/seed-2/edit/realistic-thoughts');
    expect(saved('seed-2')?.completedAt).toBeUndefined();
  });

  it('le pré-remplissage seul n’écrit jamais de valeur après', async () => {
    await act(async () => useEntryStore.setState({ entries: [draftEntry] }));
    await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));
    await goToStep(6);
    expect(screen.getByLabelText('Intensité après Tristesse')).toBeOnTheScreen();
    await closeWizard();

    expect(saved('seed-2')?.emotions).toEqual([
      { id: 'seed-2-em-1', label: 'Tristesse', before: 6 },
    ]);
  });

  it('une émotion jamais évaluée reste sans valeur après si son curseur n’est pas touché', async () => {
    await act(async () =>
      useEntryStore.setState({
        entries: [
          {
            ...draftEntry,
            emotions: [...draftEntry.emotions, { id: 'em-2', label: 'Peur' }],
          },
        ],
      })
    );
    await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));
    await goToStep(6);
    expect(screen.getByText('À évaluer')).toBeOnTheScreen();
    await press('Terminer');
    await closeRecap();

    expect(saved('seed-2')?.emotions).toEqual([
      expect.objectContaining({ label: 'Tristesse', after: 6 }),
      { id: 'em-2', label: 'Peur' },
    ]);
  });

  it('une entrée terminée reste terminée quand on retire un élément ou ajoute une émotion', async () => {
    await act(async () => useEntryStore.setState({ entries: [completedEntry] }));
    await renderApp();

    await fireEvent.press(screen.getByText(completedEntry.title!));
    await goToStep(3);
    await press('Retirer Honte');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Peur' }));
    await closeWizard();

    expect(saved('seed-1')?.emotions.map((e) => e.label)).toEqual(['Anxiété', 'Peur']);
    expect(saved('seed-1')?.completedAt).toBe(completedEntry.completedAt);
    expect(completedIds()).toEqual(['seed-1']);
  });

  it('terminer à nouveau une entrée terminée garde son premier completedAt', async () => {
    await act(async () => useEntryStore.setState({ entries: [completedEntry] }));
    await renderApp();

    await fireEvent.press(screen.getByText(completedEntry.title!));
    await goToStep(6);
    await press('Terminer');

    expect(saved('seed-1')?.completedAt).toBe(completedEntry.completedAt);
  });
});
