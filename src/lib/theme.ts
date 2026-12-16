import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useCSSVariable, useUniwind } from 'uniwind';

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
  colors: Record<keyof Theme['colors'], `--color-${string}`>;
  fonts: Record<keyof Theme['fonts'], `--font-${string}`>;
};

const { colors, fonts } = NAV_THEME;

export function useNavTheme(): Theme {
  const { theme } = useUniwind();
  const base = theme === 'dark' ? DarkTheme : DefaultTheme;
  const [primary, background, card, text, border, notification, regular, medium, bold, heavy] =
    useCSSVariable([
      colors.primary,
      colors.background,
      colors.card,
      colors.text,
      colors.border,
      colors.notification,
      fonts.regular,
      fonts.medium,
      fonts.bold,
      fonts.heavy,
    ]);

  return {
    ...base,
    colors: {
      primary: asString(primary) ?? base.colors.primary,
      background: asString(background) ?? base.colors.background,
      card: asString(card) ?? base.colors.card,
      text: asString(text) ?? base.colors.text,
      border: asString(border) ?? base.colors.border,
      notification: asString(notification) ?? base.colors.notification,
    },
    // La famille porte la graisse (Inter_700Bold…) : fontWeight reste 'normal' pour éviter le gras synthétique.
    fonts: {
      regular: fontStyle(regular, base.fonts.regular),
      medium: fontStyle(medium, base.fonts.medium),
      bold: fontStyle(bold, base.fonts.bold),
      heavy: fontStyle(heavy, base.fonts.heavy),
    },
  };
}

function asString(value: string | number | undefined): string | undefined {
  return typeof value === 'string' ? value.replace(/^['"]|['"]$/g, '') : undefined;
}

function fontStyle(
  value: string | number | undefined,
  fallback: Theme['fonts']['regular']
): Theme['fonts']['regular'] {
  const fontFamily = asString(value);
  return fontFamily ? { fontFamily, fontWeight: 'normal' } : fallback;
}
