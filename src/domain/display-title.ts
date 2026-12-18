import type { Entry } from './entry';

const MAX_LENGTH = 40;

/** Titre saisi, sinon début de la situation (~40 caractères, coupé au dernier mot entier, + « … »). */
export function displayTitle(entry: Pick<Entry, 'title' | 'situation'>): string {
  const title = entry.title?.trim();
  if (title) return title;

  const situation = entry.situation.trim();
  if (situation.length <= MAX_LENGTH) return situation;

  const head = situation.slice(0, MAX_LENGTH);
  const endsOnWord = !/\s/.test(situation.charAt(MAX_LENGTH));
  const lastSpace = head.search(/\s\S*$/);
  const cut = endsOnWord && lastSpace > 0 ? head.slice(0, lastSpace) : head;
  return `${cut.trimEnd()}…`;
}
