import { displayTitle } from './display-title';
import { completedEntry, completedShortEntry } from './fixtures';

const withText = (title: string | undefined, situation: string) => ({
  ...completedEntry,
  title,
  situation,
});

describe('displayTitle', () => {
  it('renvoie le titre saisi', () => {
    expect(displayTitle(completedEntry)).toBe('Critique du rapport en réunion');
  });

  it('ignore un titre vide ou fait d’espaces', () => {
    expect(displayTitle(withText('   ', 'Court'))).toBe('Court');
    expect(displayTitle(withText(undefined, 'Court'))).toBe('Court');
  });

  it('garde une situation courte telle quelle, sans points de suspension', () => {
    expect(displayTitle(withText(undefined, 'Une phrase de quarante caractères pile.'))).toBe(
      'Une phrase de quarante caractères pile.'
    );
  });

  it('coupe au dernier mot entier avant 40 caractères et ajoute « … »', () => {
    expect(displayTitle(withText('', completedShortEntry.situation))).toBe(
      'Réveillé·e à 4 h, impossible de me…'
    );
    expect(
      displayTitle(withText(undefined, 'Ma sœur ne m’a pas répondu depuis hier soir, rien.'))
    ).toBe('Ma sœur ne m’a pas répondu depuis hier…');
  });

  it('coupe un mot unique plus long que la limite', () => {
    expect(displayTitle(withText(undefined, 'a'.repeat(60)))).toBe(`${'a'.repeat(40)}…`);
  });

  it('retire les espaces autour de la situation', () => {
    expect(displayTitle(withText(undefined, '  Bonjour  '))).toBe('Bonjour');
  });
});
