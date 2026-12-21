import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';

import { completedEntry } from '@/domain/fixtures';
import { useEntryStore } from '@/store';
import { renderApp } from '@/test-utils/render-app';

const pressPrevious = () => fireEvent.press(screen.getByRole('button', { name: 'Précédent' }));

const OPENINGS = [
  [
    'par « Modifier » depuis le Détail',
    async () => {
      const app = await renderApp('/entry/seed-1');
      await fireEvent.press(screen.getByRole('link', { name: 'Modifier Mise en question' }));
      return app;
    },
  ],
  ['par lien profond', () => renderApp('/entry/seed-1/edit/questioning')],
] as const;

beforeEach(async () => {
  await act(async () => useEntryStore.setState({ entries: [completedEntry] }));
});

describe.each(OPENINGS)('Étape 4 ouverte %s', (_opening, openQuestioning) => {
  it('« Précédent » remonte les étapes une à une', async () => {
    const app = await openQuestioning();
    expect(app.getPathname()).toBe('/entry/seed-1/edit/questioning');

    await pressPrevious();
    expect(app.getPathname()).toBe('/entry/seed-1/edit/emotions');

    await pressPrevious();
    expect(app.getPathname()).toBe('/entry/seed-1/edit/automatic-thoughts');
  });

  it('le retour arrière du système revient à l’étape 3, pas hors du wizard', async () => {
    const app = await openQuestioning();

    await act(async () => router.back());

    expect(app.getPathname()).toBe('/entry/seed-1/edit/emotions');
  });
});
