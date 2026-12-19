import { act, fireEvent, screen } from 'expo-router/testing-library';

import { completedEntry, draftEntry } from '@/domain/fixtures';
import { selectEntryById } from '@/store/entry-store';
import { renderApp } from '@/test-utils/render-app';
import { useEntryStore } from '@/store';

const CONFIRM_TITLE = 'Supprimer définitivement cette entrée ?';

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const stored = (id: string) => selectEntryById(id)(useEntryStore.getState());

beforeEach(async () => {
  await act(async () => useEntryStore.setState({ entries: [completedEntry, draftEntry] }));
});

describe('Supprimer depuis le Détail', () => {
  async function openDetail(title: string) {
    const app = await renderApp();
    await fireEvent.press(screen.getByText(title));
    return app;
  }

  it('demande confirmation avant de supprimer', async () => {
    await openDetail(completedEntry.title!);

    await press('Supprimer l’entrée');

    expect(screen.getByText(CONFIRM_TITLE)).toBeOnTheScreen();
    expect(
      screen.getByText('Elle disparaîtra de BeckCol. Cette action est irréversible.')
    ).toBeOnTheScreen();
    expect(stored(completedEntry.id)).toBeDefined();
  });

  it('« Annuler » referme la confirmation sans rien supprimer', async () => {
    const app = await openDetail(completedEntry.title!);

    await press('Supprimer l’entrée');
    await press('Annuler');

    expect(screen.queryByText(CONFIRM_TITLE)).not.toBeOnTheScreen();
    expect(stored(completedEntry.id)).toBeDefined();
    expect(app.getPathname()).toBe('/entry/seed-1');
    expect(screen.getByRole('heading', { name: completedEntry.title })).toBeOnTheScreen();
  });

  it.each([
    ['une entrée terminée', completedEntry, draftEntry],
    ['un brouillon', draftEntry, completedEntry],
  ])('« Supprimer » retire %s et ramène à Home', async (_label, deleted, kept) => {
    const app = await openDetail(deleted.title!);

    await press('Supprimer l’entrée');
    await press('Supprimer');

    expect(app.getPathname()).toBe('/');
    expect(stored(deleted.id)).toBeUndefined();
    expect(stored(kept.id)).toBeDefined();
    expect(screen.queryByText(deleted.title!)).not.toBeOnTheScreen();
    expect(screen.getByText(kept.title!)).toBeOnTheScreen();
  });
});

describe('Supprimer depuis Home', () => {
  const requestDelete = (title: string) =>
    fireEvent(
      screen.getByRole('button', { name: new RegExp(`^${title}, `) }),
      'accessibilityAction',
      { nativeEvent: { actionName: 'delete' } }
    );

  it('« Annuler » ne supprime rien', async () => {
    await renderApp();

    await requestDelete(draftEntry.title!);
    expect(screen.getByText(CONFIRM_TITLE)).toBeOnTheScreen();
    await press('Annuler');

    expect(screen.queryByText(CONFIRM_TITLE)).not.toBeOnTheScreen();
    expect(stored(draftEntry.id)).toBeDefined();
    expect(screen.getByText(draftEntry.title!)).toBeOnTheScreen();
  });

  it.each([
    ['un brouillon', draftEntry, completedEntry],
    ['une entrée terminée', completedEntry, draftEntry],
  ])('« Supprimer » retire %s de la liste', async (_label, deleted, kept) => {
    const app = await renderApp();

    await requestDelete(deleted.title!);
    await press('Supprimer');

    expect(app.getPathname()).toBe('/');
    expect(stored(deleted.id)).toBeUndefined();
    expect(screen.queryByText(deleted.title!)).not.toBeOnTheScreen();
    expect(screen.getByText(kept.title!)).toBeOnTheScreen();
  });
});
