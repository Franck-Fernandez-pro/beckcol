import { act, renderHook } from '@testing-library/react-native';
import { useForm } from 'react-hook-form';

import { draftEntry } from '@/domain/fixtures';
import { selectEntryById } from '@/store/entry-store';
import { useEntryStore } from '@/store';

import { initialValues, type FormValues } from './form';
import { useAutosave } from './use-autosave';

const saved = () => selectEntryById('new')(useEntryStore.getState());

async function setup(values: Partial<FormValues> = {}) {
  const hook = await renderHook(() => {
    const form = useForm<FormValues>({
      defaultValues: { ...initialValues('new', undefined), ...values },
    });
    useAutosave(form);
    return form;
  });
  return hook;
}

beforeEach(async () => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-18T10:00:00.000Z'));
  await act(async () => useEntryStore.setState({ entries: [] }));
});
afterEach(() => jest.useRealTimers());

describe('useAutosave', () => {
  it('enregistre la situation 500 ms après la dernière frappe', async () => {
    const { result } = await setup();

    await act(async () => result.current.setValue('situation', 'Réunion'));
    await act(async () => jest.advanceTimersByTime(499));
    expect(saved()).toBeUndefined();

    await act(async () => jest.advanceTimersByTime(1));
    expect(saved()?.situation).toBe('Réunion');
    expect(saved()?.createdAt).toBe('2026-12-18T10:00:00.500Z');
  });

  it('regroupe des frappes rapprochées en une seule écriture', async () => {
    const { result } = await setup();

    await act(async () => result.current.setValue('situation', 'R'));
    await act(async () => jest.advanceTimersByTime(300));
    await act(async () => result.current.setValue('situation', 'Ré'));
    await act(async () => jest.advanceTimersByTime(300));
    expect(saved()).toBeUndefined();

    await act(async () => jest.advanceTimersByTime(200));
    expect(saved()?.situation).toBe('Ré');
  });

  it.each(['', '   \n'])('n’enregistre rien quand la situation est vide (%j)', async (text) => {
    const { result, unmount } = await setup();

    await act(async () => result.current.setValue('situation', text));
    await act(async () => jest.advanceTimersByTime(1000));
    await unmount();

    expect(useEntryStore.getState().entries).toEqual([]);
  });

  it('n’enregistre rien tant que rien n’a été modifié', async () => {
    const { unmount } = await setup({ situation: draftEntry.situation });
    await act(async () => jest.advanceTimersByTime(1000));
    await unmount();

    expect(useEntryStore.getState().entries).toEqual([]);
  });

  it('enregistre sans attendre à la fermeture de l’écran', async () => {
    const { result, unmount } = await setup();

    await act(async () => result.current.setValue('situation', 'Dernière frappe'));
    await unmount();

    expect(saved()?.situation).toBe('Dernière frappe');
  });

  it('range un titre vide sous « pas de titre » et garde completedAt', async () => {
    useEntryStore.getState().upsertEntry({
      ...initialValues('new', undefined),
      situation: 'Déjà là',
      completedAt: '2026-12-01T00:00:00.000Z',
    });
    const { result } = await setup({ situation: 'Déjà là' });

    await act(async () => result.current.setValue('situation', 'Modifiée'));
    await act(async () => jest.advanceTimersByTime(500));

    expect(saved()?.title).toBeUndefined();
    expect(saved()?.completedAt).toBe('2026-12-01T00:00:00.000Z');
  });
});
