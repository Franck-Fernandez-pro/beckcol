import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useCSSVariable, useUniwind } from 'uniwind';

type ColorName = keyof Theme['colors'];
type FontName = keyof Theme['fonts'];

/**
 * Thème de navigation (en-têtes, fond des écrans) aligné sur les tokens de global.css.
 * Chaque couleur et chaque police est lue dans une variable CSS : aucune valeur en dur.
 * - card = background : la barre de navigation se fond dans l'écran (cf. design/screens).
 * - primary = primary-text : le bouton retour est du texte sur le fond, jamais primary.
 */
export const NAV_THEME = {
  colors: {
    primary: '--color-primary-text',
    background: '--color-background',
    card: '--color-background',
    text: '--color-foreground',
    border: '--color-border',
    notification: '--color-destructive',
  },
  fonts: {
    regular: '--font-sans',
    medium: '--font-medium',
    bold: '--font-bold',
    heavy: '--font-bold',
  },
} as const satisfies {
  colors: Record<ColorName, `--color-${string}`>;
  fonts: Record<FontName, `--font-${string}`>;
};

const COLOR_NAMES = Object.keys(NAV_THEME.colors) as ColorName[];
const FONT_NAMES = Object.keys(NAV_THEME.fonts) as FontName[];
const VARIABLES: string[] = [
  ...COLOR_NAMES.map((name) => NAV_THEME.colors[name]),
  ...FONT_NAMES.map((name) => NAV_THEME.fonts[name]),
];

export function useNavTheme(): Theme {
  const { theme } = useUniwind();
  const values = useCSSVariable(VARIABLES);
  const base = theme === 'dark' ? DarkTheme : DefaultTheme;

  const colors = { ...base.colors };
  COLOR_NAMES.forEach((name, index) => {
    colors[name] = unquote(values[index]) ?? base.colors[name];
  });

  // La famille porte la graisse (Inter_700Bold…) : fontWeight reste 'normal' pour éviter le gras synthétique.
  const fonts = { ...base.fonts };
  FONT_NAMES.forEach((name, index) => {
    const fontFamily = unquote(values[COLOR_NAMES.length + index]);
    if (fontFamily) fonts[name] = { fontFamily, fontWeight: 'normal' };
  });

  return { ...base, colors, fonts };
}

/** Valeur texte d'une variable CSS, sans les guillemets éventuels ('Inter_400Regular'). */
function unquote(value: string | number | undefined): string | undefined {
  return typeof value === 'string' ? value.replace(/^['"]|['"]$/g, '') : undefined;
}
