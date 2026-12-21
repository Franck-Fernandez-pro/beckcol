import { router } from 'expo-router';
import { act, renderRouter } from 'expo-router/testing-library';
import type { ReactElement } from 'react';

import type { Entry } from '@/domain/entry';
import { useEntryStore } from '@/store';

import EditLayout from '../../app/entry/[id]/edit/_layout';
import { TestRootLayout } from './render-app';

type Options = {
  id?: string;
  entry?: Partial<Entry>;
};

export async function renderInEditSession(ui: ReactElement, { id = 'new', entry }: Options = {}) {
  if (entry) {
    const saved: Entry = { ...savedEntryDefaults, ...entry, id };
    await act(async () =>
      useEntryStore.setState((state) => ({
        entries: [...state.entries.filter((e) => e.id !== id), saved],
      }))
    );
  }

  const result = await renderRouter(
    {
      _layout: TestRootLayout,
      index: () => null,
      'entry/[id]/edit/_layout': EditLayout,
      'entry/[id]/edit/screen': () => ui,
    },
    { initialUrl: '/' }
  );
  // La session est ouverte par-dessus l'accueil, pour que sa fermeture retire vraiment la route.
  await act(async () => router.push(`/entry/${id}/edit/screen`));

  return {
    ...result,
    close: () => act(async () => router.back()),
  };
}

const savedEntryDefaults: Entry = {
  id: 'new',
  situationDate: '2026-12-18T09:00:00.000Z',
  situation: 'Réunion',
  automaticThoughts: [],
  emotions: [],
  realisticThoughts: [],
  createdAt: '2026-12-18T09:00:00.000Z',
  updatedAt: '2026-12-18T09:00:00.000Z',
};
