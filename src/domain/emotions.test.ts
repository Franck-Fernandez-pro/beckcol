import type { Emotion } from './entry';
import { customEmotions, hasEmotion, isSameEmotionLabel, PREDEFINED_EMOTIONS } from './emotions';
import { completedEntry, CUSTOM_EMOTIONS, draftEntry } from './fixtures';

const emotion = (label: string): Emotion => ({ id: label, label });
const withEmotions = (...labels: string[]) => ({ emotions: labels.map(emotion) });

describe('PREDEFINED_EMOTIONS', () => {
  it('propose les dix émotions de la feuille, dans l’ordre des puces', () => {
    expect(PREDEFINED_EMOTIONS).toEqual([
      'Tristesse',
      'Anxiété',
      'Peur',
      'Colère',
      'Honte',
      'Culpabilité',
      'Frustration',
      'Déception',
      'Jalousie',
      'Dégoût',
    ]);
  });
});

describe('isSameEmotionLabel', () => {
  it.each(['Honte', 'honte', 'HONTE', '  Honte ', ' honte'])(
    'reconnaît « %s » comme Honte',
    (label) => {
      expect(isSameEmotionLabel(' Honte', label)).toBe(true);
    }
  );

  it('distingue les émotions qui ne diffèrent que par leurs accents', () => {
    expect(isSameEmotionLabel('Colère', 'Colere')).toBe(false);
  });

  it('distingue deux émotions différentes', () => {
    expect(isSameEmotionLabel('Honte', 'Peur')).toBe(false);
  });
});

describe('hasEmotion', () => {
  it('reconnaît une émotion déjà ajoutée, quelle que soit sa casse', () => {
    expect(hasEmotion([emotion('Anxiété'), emotion(' honte ')], 'Honte')).toBe(true);
  });

  it('répond non pour une émotion absente ou une liste vide', () => {
    expect(hasEmotion([emotion('Honte')], 'Peur')).toBe(false);
    expect(hasEmotion([], 'Peur')).toBe(false);
  });
});

describe('customEmotions', () => {
  it('ne déduit aucune émotion perso des entrées d’exemple, qui n’utilisent que la liste', () => {
    expect(customEmotions([completedEntry, draftEntry])).toEqual([]);
  });

  it('reprend les émotions perso dans l’ordre de leur première utilisation', () => {
    const entries = [
      withEmotions('Honte', CUSTOM_EMOTIONS[0]!),
      withEmotions(CUSTOM_EMOTIONS[1]!, 'Anxiété'),
    ];

    expect(customEmotions(entries)).toEqual(['Solitude', 'Impuissance']);
  });

  it('écarte les émotions prédéfinies, quelle que soit leur casse', () => {
    expect(customEmotions([withEmotions('honte', ' TRISTESSE ', 'Solitude')])).toEqual([
      'Solitude',
    ]);
  });

  it('ne garde qu’une fois une émotion perso utilisée dans plusieurs entrées', () => {
    const entries = [withEmotions('Solitude'), withEmotions(' solitude ', 'Impuissance')];

    expect(customEmotions(entries)).toEqual(['Solitude', 'Impuissance']);
  });

  it('nettoie les espaces de bord et ignore les libellés vides', () => {
    expect(customEmotions([withEmotions('  Solitude ', '   ')])).toEqual(['Solitude']);
  });
});
