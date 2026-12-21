import { act, fireEvent, screen } from 'expo-router/testing-library';
import { useEffect } from 'react';
import { useFormContext, type UseFormReturn } from 'react-hook-form';
import { AppState, type AppStateStatus } from 'react-native';

import { completedEntry, draftEntry } from '@/domain/fixtures';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';
import { renderInEditSession } from '@/test-utils/render-in-edit-session';

import { useEntryEditSession, type FormValues } from './entry-edit-session';
import { OutcomeStep } from './outcome-step';

const saved = () => selectEntryById('new')(useEntryStore.getState());

const probe = {} as {
  form: UseFormReturn<FormValues>;
  session: ReturnType<typeof useEntryEditSession>;
};

function Probe() {
  const form = useFormContext<FormValues>();
  const session = useEntryEditSession();
  useEffect(() => {
    probe.form = form;
    probe.session = session;
  });
  return null;
}

const type = (name: 'situation' | 'title' | 'questioning', value: string) =>
  act(async () => probe.form.setValue(name, value));
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

const goToBackground = () => {
  const listeners = jest
    .mocked(AppState.addEventListener)
    .mock.calls.filter(([event]) => event === 'change')
    .map(([, listener]) => listener as (state: AppStateStatus) => void);
  return act(async () => listeners.at(-1)?.('background'));
};

beforeEach(async () => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-18T10:00:00.000Z'));
  await act(async () => useEntryStore.setState({ entries: [] }));
});
afterEach(() => jest.useRealTimers());

describe('Session d’édition : enregistrement automatique', () => {
  it('enregistre 500 ms après la dernière modification', async () => {
    await renderInEditSession(<Probe />);

    await type('situation', 'Réunion');
    await wait(499);
    expect(saved()).toBeUndefined();

    await wait(1);
    expect(saved()?.situation).toBe('Réunion');
    expect(saved()?.createdAt).toBe('2026-12-18T10:00:00.500Z');
  });

  it('regroupe des modifications rapprochées en une seule écriture', async () => {
    await renderInEditSession(<Probe />);

    await type('situation', 'R');
    await wait(300);
    await type('situation', 'Ré');
    await wait(300);
    expect(saved()).toBeUndefined();

    await wait(200);
    expect(saved()?.situation).toBe('Ré');
  });

  it('enregistre sans attendre au passage en arrière-plan', async () => {
    await renderInEditSession(<Probe />);

    await type('situation', 'Avant de quitter l’app');
    await goToBackground();

    expect(saved()?.situation).toBe('Avant de quitter l’app');
  });

  it('enregistre sans attendre à la fermeture de la route', async () => {
    const { close } = await renderInEditSession(<Probe />);

    await type('situation', 'Dernière frappe');
    await close();

    expect(saved()?.situation).toBe('Dernière frappe');
  });

  it('n’écrit rien tant que rien n’a été modifié', async () => {
    const { close } = await renderInEditSession(<Probe />, { entry: {} });
    const before = saved();

    await wait(1000);
    await close();

    expect(saved()).toBe(before);
  });

  it.each(['', '   \n'])('ne crée jamais une nouvelle Entry sans Situation (%j)', async (text) => {
    const { close } = await renderInEditSession(<Probe />);

    await type('title', 'Un titre');
    await type('situation', text);
    await wait(1000);
    await goToBackground();
    await close();

    expect(useEntryStore.getState().entries).toEqual([]);
  });

  it('enregistre les autres champs d’une Entry existante dont la Situation est vidée', async () => {
    const { close } = await renderInEditSession(<Probe />, { entry: { situation: 'Réunion' } });

    await type('situation', '');
    await type('questioning', 'Deux sections précises');
    await close();

    expect(saved()?.questioning).toBe('Deux sections précises');
    expect(saved()?.situation).toBe('Réunion');
  });

  it.each(['', '   '])('enregistre un Title vide comme absent (%j)', async (title) => {
    await renderInEditSession(<Probe />, { entry: { title: 'Ancien titre' } });

    await type('title', title);
    await wait(500);

    expect(saved()?.title).toBeUndefined();
  });

  it('n’écrase jamais completedAt', async () => {
    await renderInEditSession(<Probe />, { entry: completedEntry });

    await type('situation', 'Modifiée');
    await wait(500);

    expect(saved()?.situation).toBe('Modifiée');
    expect(saved()?.completedAt).toBe(completedEntry.completedAt);
  });
});

describe('Session d’édition : terminer', () => {
  const filledDraft = {
    ...completedEntry,
    completedAt: undefined,
    emotions: [
      { id: 'em-1', label: 'Honte', before: 7 },
      { id: 'em-2', label: 'Anxiété', before: 6 },
    ],
  };

  it('écrit les after, enregistre et termine quand rien ne manque', async () => {
    await renderInEditSession(<Probe />, { entry: filledDraft });

    let result;
    await act(async () => {
      result = probe.session.complete({ 'em-1': 3 });
    });

    expect(result).toEqual({ status: 'completed' });
    expect(saved()?.completedAt).toBe('2026-12-18T10:00:00.000Z');
    expect(saved()?.emotions).toEqual([
      { id: 'em-1', label: 'Honte', before: 7, after: 3 },
      { id: 'em-2', label: 'Anxiété', before: 6, after: 6 },
    ]);
  });

  it('enregistre les dernières modifications avant de vérifier ce qui manque', async () => {
    await renderInEditSession(<Probe />, { entry: { ...filledDraft, questioning: '' } });

    await type('questioning', 'Deux sections précises');
    let result;
    await act(async () => {
      result = probe.session.complete({});
    });

    expect(result).toEqual({ status: 'completed' });
    expect(saved()?.questioning).toBe('Deux sections précises');
  });

  it('renvoie les éléments manquants et laisse l’Entry en Draft, after enregistrés', async () => {
    await renderInEditSession(<Probe />, { entry: draftEntry });

    let result;
    await act(async () => {
      result = probe.session.complete({});
    });

    expect(result).toEqual({
      status: 'incomplete',
      missing: [
        { message: 'Aucune mise en question', step: 'questioning' },
        { message: 'Aucune pensée réaliste', step: 'realistic-thoughts' },
      ],
    });
    expect(saved()?.completedAt).toBeUndefined();
    expect(saved()?.emotions).toEqual([
      { id: 'seed-2-em-1', label: 'Tristesse', before: 6, after: 6 },
    ]);
  });

  it('termine quand même une Entry incomplète', async () => {
    await renderInEditSession(<Probe />, { entry: draftEntry });

    await act(async () => {
      probe.session.complete({});
    });
    await act(async () => probe.session.completeAnyway());

    expect(saved()?.completedAt).toBe('2026-12-18T10:00:00.000Z');
  });

  it('garde le premier completedAt quand on termine à nouveau', async () => {
    await renderInEditSession(<Probe />, { entry: completedEntry });

    await act(async () => {
      probe.session.complete({ 'seed-1-em-1': 1 });
    });

    expect(saved()?.completedAt).toBe(completedEntry.completedAt);
    expect(saved()?.emotions[0]?.after).toBe(1);
  });

  it('n’écrit aucun after sans « terminer », même curseur pré-rempli ou déplacé', async () => {
    const { close } = await renderInEditSession(
      <>
        <OutcomeStep id="new" />
        <Probe />
      </>,
      { entry: draftEntry }
    );

    await fireEvent(screen.getByLabelText('Intensité après Tristesse'), 'valueChange', 2);
    await type('questioning', 'Elle était peut-être occupée');
    await close();

    expect(saved()?.questioning).toBe('Elle était peut-être occupée');
    expect(saved()?.emotions).toEqual([{ id: 'seed-2-em-1', label: 'Tristesse', before: 6 }]);
  });
});
