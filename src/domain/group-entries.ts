import type { Entry } from './entry';

const byRecentSituation = (a: Entry, b: Entry) =>
  Date.parse(b.situationDate) - Date.parse(a.situationDate);

/** Home : Drafts (« À terminer ») et Completed Entries (« Terminées »), les plus récentes d'abord. */
export function groupEntries(entries: Entry[]): { drafts: Entry[]; completed: Entry[] } {
  return {
    drafts: entries.filter((e) => !e.completedAt).sort(byRecentSituation),
    completed: entries.filter((e) => e.completedAt).sort(byRecentSituation),
  };
}
