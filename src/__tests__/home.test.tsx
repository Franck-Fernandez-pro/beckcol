import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SEED_ENTRIES } from '@/domain/fixtures';
import { useEntryStore } from '@/store';

import Home from '../../app/index';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'new-id' }));

const renderHome = () =>
  render(
    <GestureHandlerRootView>
      <Home />
    </GestureHandlerRootView>
  );

beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => useEntryStore.setState({ entries: [] }));
});

describe('Home', () => {
  it('affiche l’état vide au premier lancement', async () => {
    await renderHome();

    expect(screen.getByRole('heading', { name: 'BeckCol' })).toBeOnTheScreen();
    expect(screen.getByText('Aucune entrée pour l’instant')).toBeOnTheScreen();
    expect(screen.getByText('Touche + pour commencer.')).toBeOnTheScreen();
    expect(screen.queryByText('À terminer')).not.toBeOnTheScreen();
  });

  it('affiche « À terminer » puis « Terminées », avec leur nombre', async () => {
    await act(async () => useEntryStore.setState({ entries: SEED_ENTRIES }));
    await renderHome();

    expect(screen.getByText('À terminer')).toBeOnTheScreen();
    expect(screen.getByText('Terminées')).toBeOnTheScreen();
    expect(screen.getAllByText(/^\d$/).map((n) => n.props.children)).toEqual([1, 2]);
    expect(screen.getByText('Critique du rapport en réunion')).toBeOnTheScreen();
    expect(screen.getByText('lun. 14 déc., 18:30')).toBeOnTheScreen();
    expect(screen.getByText('mar. 15 déc., 21:40')).toBeOnTheScreen();
  });

  it('masque la section « Terminées » quand il n’y a que des brouillons', async () => {
    await act(async () => useEntryStore.setState({ entries: [SEED_ENTRIES[1]!] }));
    await renderHome();

    expect(screen.getByText('À terminer')).toBeOnTheScreen();
    expect(screen.queryByText('Terminées')).not.toBeOnTheScreen();
  });

  it('« + » ouvre l’étape Situation d’une nouvelle entrée', async () => {
    await renderHome();
    await fireEvent.press(screen.getByRole('button', { name: 'Nouvelle entrée' }));

    expect(router.push).toHaveBeenCalledWith('/entry/new-id/edit/situation');
  });

  it('toucher un brouillon ouvre son Détail', async () => {
    await act(async () => useEntryStore.setState({ entries: SEED_ENTRIES }));
    await renderHome();
    await fireEvent.press(screen.getByText('Message de ma sœur resté sans réponse depuis hier'));

    expect(router.push).toHaveBeenCalledWith('/entry/seed-2');
  });

  it('toucher une entrée terminée ouvre son Détail', async () => {
    await act(async () => useEntryStore.setState({ entries: SEED_ENTRIES }));
    await renderHome();
    await fireEvent.press(screen.getByText('Critique du rapport en réunion'));

    expect(router.push).toHaveBeenCalledWith('/entry/seed-1');
  });
});
