import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');

function readCss(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
}

// Prettier écrit les couleurs hexadécimales en minuscules : on compare des valeurs normalisées.
function normalize(value: string): string {
  return value
    .trim()
    .replace(/#[0-9a-f]{3,8}\b/gi, (hex) => hex.toLowerCase())
    .replace(/\s*,\s*/g, ',');
}

function declarations(block: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (name && value) result[name] = normalize(value);
  }
  return result;
}

function variant(css: string, name: 'light' | 'dark'): Record<string, string> {
  const block = css.match(new RegExp(`@variant ${name}\\s*\\{([^}]*)\\}`))?.[1];
  if (block === undefined) throw new Error(`@variant ${name} introuvable`);
  return declarations(block);
}

function theme(css: string): Record<string, string> {
  return Object.assign(
    {},
    ...[...css.matchAll(/@theme\s*\{([^}]*)\}/g)].map(([, block]) => declarations(block ?? ''))
  );
}

const design = readCss('design/tokens/global.css');
const project = readCss('global.css');

describe('global.css du projet', () => {
  it.each(['light', 'dark'] as const)('reprend les couleurs %s du design', (mode) => {
    expect(variant(project, mode)).toMatchObject(variant(design, mode));
  });

  it('déclare les mêmes variables en clair et en sombre', () => {
    const light = Object.keys(variant(project, 'light')).sort();
    const dark = Object.keys(variant(project, 'dark')).sort();
    expect(dark).toEqual(light);
  });

  it('reprend les rayons et les polices du design', () => {
    expect(theme(project)).toMatchObject(theme(design));
  });
});

describe('écran de lancement (app.json)', () => {
  const plugins: unknown[] = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).expo.plugins;
  const splash = plugins.find(
    (plugin): plugin is [string, { backgroundColor: string; dark: { backgroundColor: string } }] =>
      Array.isArray(plugin) && plugin[0] === 'expo-splash-screen'
  )?.[1];

  it('a le fond background du design en clair et en sombre', () => {
    expect(normalize(splash?.backgroundColor ?? '')).toBe(
      variant(design, 'light')['--color-background']
    );
    expect(normalize(splash?.dark.backgroundColor ?? '')).toBe(
      variant(design, 'dark')['--color-background']
    );
  });
});
