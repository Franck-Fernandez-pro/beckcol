import { act, fireEvent, screen } from 'expo-router/testing-library';

import { completedEntry, draftEntry } from '@/domain/fixtures';
import { renderApp } from '@/test-utils/render-app';
import { useEntryStore } from '@/store';

jest.mock('expo-crypto', () => ({ randomUUID: () => 'new-entry' }));

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const pressLink = (name: string) => fireEvent.press(screen.getByRole('link', { name }));

beforeEach(async () => {
  await act(async () => useEntryStore.setState({ entries: [completedEntry, draftEntry] }));
});

describe('Ouvrir le Détail depuis Home', () => {
  it('une entrée terminée ouvre son Détail', async () => {
    const app = await renderApp();

    await fireEvent.press(screen.getByText(completedEntry.title!));

    expect(app.getPathname()).toBe('/entry/seed-1');
    expect(screen.getByRole('heading', { name: completedEntry.title })).toBeOnTheScreen();
    expect(screen.getByText('lun. 14 déc., 18:30')).toBeOnTheScreen();
    expect(screen.getByText('Terminée')).toBeOnTheScreen();
  });

  it('un brouillon ouvre son Détail', async () => {
    const app = await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));

    expect(app.getPathname()).toBe('/entry/seed-2');
    expect(screen.getByText('Brouillon')).toBeOnTheScreen();
  });

  it('« BeckCol » ramène à Home', async () => {
    const app = await renderApp();

    await fireEvent.press(screen.getByText(draftEntry.title!));
    await pressLink('BeckCol');

    expect(app.getPathname()).toBe('/');
  });
});

describe('Reprendre', () => {
  it('n’apparaît pas sur une entrée terminée', async () => {
    await renderApp('/entry/seed-1');

    expect(screen.queryByRole('button', { name: /Reprendre/ })).not.toBeOnTheScreen();
    expect(screen.queryByText(/Reprend à l’étape/)).not.toBeOnTheScreen();
  });

  it('ouvre la première étape vide d’un brouillon', async () => {
    const app = await renderApp('/entry/seed-2');

    expect(screen.getByText('Reprend à l’étape 4 · Mise en question')).toBeOnTheScreen();

    await press('Reprendre');

    expect(app.getPathname()).toBe('/entry/seed-2/edit/questioning');
  });

  it('ouvre l’étape 6 · Résultat quand aucune étape n’est vide', async () => {
    const filled = { ...completedEntry, id: 'filled', completedAt: undefined };
    filled.emotions = filled.emotions.map(({ after: _after, ...emotion }) => emotion);
    await act(async () => useEntryStore.setState({ entries: [filled] }));
    const app = await renderApp('/entry/filled');

    expect(screen.getByText('Reprend à l’étape 6 · Résultat')).toBeOnTheScreen();

    await press('Reprendre');

    expect(app.getPathname()).toBe('/entry/filled/edit/outcome');
  });
});

describe('Bloc émotions', () => {
  it('compare avant et après quand l’Outcome est fait', async () => {
    await renderApp('/entry/seed-1');

    expect(screen.getByText('Émotions · avant → après')).toBeOnTheScreen();
    expect(screen.getByLabelText('Honte, avant 7, après 3')).toBeOnTheScreen();
    expect(screen.getByLabelText('Anxiété, avant 6, après 2')).toBeOnTheScreen();
    expect(screen.queryByText(/à réévaluer/)).not.toBeOnTheScreen();
  });

  it('n’affiche que l’avant d’une émotion pas encore réévaluée', async () => {
    const [honte, anxiete] = completedEntry.emotions;
    const { after: _after, ...anxieteAvant } = anxiete!;
    await act(async () =>
      useEntryStore.setState({ entries: [{ ...completedEntry, emotions: [honte!, anxieteAvant] }] })
    );
    await renderApp('/entry/seed-1');

    expect(screen.getByText('Émotions · avant → après')).toBeOnTheScreen();
    expect(screen.getByLabelText('Honte, avant 7, après 3')).toBeOnTheScreen();
    expect(screen.getByLabelText('Anxiété, avant 6')).toBeOnTheScreen();
  });

  it('sans réévaluation, montre l’avant et invite à l’étape Résultat', async () => {
    await renderApp('/entry/seed-2');

    expect(screen.getByText('Émotions · avant')).toBeOnTheScreen();
    expect(screen.getByLabelText('Tristesse, avant 6')).toBeOnTheScreen();
    expect(screen.getByText('Après : à réévaluer à l’étape Résultat.')).toBeOnTheScreen();
  });

  it('est masqué sans émotion', async () => {
    await act(async () => useEntryStore.setState({ entries: [{ ...draftEntry, emotions: [] }] }));
    await renderApp('/entry/seed-2');

    expect(screen.queryByText(/^Émotions · /)).not.toBeOnTheScreen();
  });
});

const CARDS = [
  ['Situation', 'situation'],
  ['Pensées automatiques', 'automatic-thoughts'],
  ['Émotions', 'emotions'],
  ['Mise en question', 'questioning'],
  ['Pensées réalistes', 'realistic-thoughts'],
] as const;

describe('Cartes', () => {
  it('sont dépliées par défaut, dans l’ordre des colonnes', async () => {
    await renderApp('/entry/seed-1');

    const triggers = screen.getAllByRole('button', { expanded: true });
    expect(triggers.map((trigger) => trigger.props.accessibilityLabel)).toEqual(
      CARDS.map(([title]) => title)
    );
  });

  it('montrent le contenu avec conviction et intensité avant', async () => {
    await renderApp('/entry/seed-1');

    expect(screen.getByText(completedEntry.situation)).toBeOnTheScreen();
    expect(screen.getByText('Je ne suis pas à la hauteur')).toBeOnTheScreen();
    expect(screen.getByText('80 %')).toBeOnTheScreen();
    expect(screen.getByText('7 / 10')).toBeOnTheScreen();
    expect(screen.getByText(completedEntry.questioning!)).toBeOnTheScreen();
    expect(screen.getByText('J’ai déjà rendu des rapports bien reçus')).toBeOnTheScreen();
    expect(screen.getByText('85 %')).toBeOnTheScreen();
  });

  it('se replient et se déplient', async () => {
    await renderApp('/entry/seed-1');

    await press('Situation');

    expect(screen.getByRole('button', { name: 'Situation' })).not.toBeExpanded();
    expect(screen.queryByText(completedEntry.situation)).not.toBeOnTheScreen();

    await press('Situation');

    expect(screen.getByText(completedEntry.situation)).toBeOnTheScreen();
  });

  it.each(CARDS)('« Modifier %s » ouvre son étape', async (title, step) => {
    const app = await renderApp('/entry/seed-1');

    await pressLink(`Modifier ${title}`);

    expect(app.getPathname()).toBe(`/entry/seed-1/edit/${step}`);
  });

  it('une carte vide propose « Compléter » vers son étape, même sur une entrée terminée', async () => {
    await act(async () =>
      useEntryStore.setState({
        entries: [{ ...completedEntry, questioning: '  ', realisticThoughts: [] }],
      })
    );
    const app = await renderApp('/entry/seed-1');

    expect(screen.getAllByText('Non renseigné ·')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: 'Compléter Situation' })).not.toBeOnTheScreen();

    await pressLink('Compléter Pensées réalistes');

    expect(app.getPathname()).toBe('/entry/seed-1/edit/realistic-thoughts');
  });

  it('la carte Émotions liste une émotion sans intensité, « À évaluer »', async () => {
    await act(async () =>
      useEntryStore.setState({
        entries: [{ ...draftEntry, emotions: [{ id: 'em-1', label: 'Peur' }] }],
      })
    );
    await renderApp('/entry/seed-2');

    expect(screen.getByText('À évaluer')).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Compléter Émotions' })).not.toBeOnTheScreen();
  });

  it('« Compléter Mise en question » ouvre l’étape 4 d’un brouillon', async () => {
    const app = await renderApp('/entry/seed-2');

    await pressLink('Compléter Mise en question');

    expect(app.getPathname()).toBe('/entry/seed-2/edit/questioning');
  });
});

describe('Wizard ouvert depuis le Détail', () => {
  const closeWizard = () => press('Fermer');
  // Le Stack de app/_layout est monté sous la route « __root » d'expo-router.
  const rootStack = (app: Awaited<ReturnType<typeof renderApp>>) =>
    app.getRouterState()?.routes[0]?.state?.routes.map((route) => route.name);
  const HOME_THEN_DETAIL = ['index', 'entry/[id]/index'];

  it('✕ ramène au Détail, puis « BeckCol » à Home', async () => {
    const app = await renderApp();

    await fireEvent.press(screen.getByText(completedEntry.title!));
    await pressLink('Modifier Émotions');
    expect(app.getPathname()).toBe('/entry/seed-1/edit/emotions');

    await closeWizard();
    expect(app.getPathname()).toBe('/entry/seed-1');
    expect(rootStack(app)).toEqual(HOME_THEN_DETAIL);

    await pressLink('BeckCol');
    expect(app.getPathname()).toBe('/');
  });

  it('le Détail montre la modification faite dans le wizard', async () => {
    await renderApp('/entry/seed-1');

    await pressLink('Modifier Situation');
    await fireEvent.changeText(screen.getByLabelText('Situation'), 'Réunion de lundi');
    await closeWizard();

    expect(screen.getByText('Réunion de lundi')).toBeOnTheScreen();
  });

  it('« Terminer » arrive sur le Détail de l’entrée, sans laisser le wizard dans la pile', async () => {
    const filled = { ...completedEntry, id: 'filled', completedAt: undefined };
    await act(async () => useEntryStore.setState({ entries: [filled] }));
    const app = await renderApp();

    await fireEvent.press(screen.getByText(filled.title!));
    await press('Reprendre');
    await press('Terminer');

    expect(app.getPathname()).toBe('/entry/filled');
    expect(rootStack(app)).toEqual(HOME_THEN_DETAIL);
    expect(screen.getByText('Terminée')).toBeOnTheScreen();

    await pressLink('BeckCol');
    expect(app.getPathname()).toBe('/');
  });

  it('« Terminer quand même » d’une nouvelle entrée arrive sur son Détail, au-dessus de Home', async () => {
    const app = await renderApp();

    await press('Nouvelle entrée');
    await fireEvent.changeText(screen.getByLabelText('Situation'), 'Réveillé·e à 4 h');
    await press('Étape 6 sur 6');
    await press('Terminer');
    await press('Terminer quand même');

    expect(app.getPathname()).toBe('/entry/new-entry');
    expect(rootStack(app)).toEqual(HOME_THEN_DETAIL);
    expect(screen.getByText('Terminée')).toBeOnTheScreen();

    await pressLink('BeckCol');
    expect(app.getPathname()).toBe('/');
    expect(screen.getByText('Réveillé·e à 4 h')).toBeOnTheScreen();
  });
});
