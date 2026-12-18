import { formatEntryDate } from './format-date';

describe('formatEntryDate', () => {
  it('formate en français : jour abrégé, jour, mois abrégé, heure', () => {
    expect(formatEntryDate('2026-12-14T18:30:00.000Z', 'UTC')).toBe('lun. 14 déc., 18:30');
    expect(formatEntryDate('2026-12-12T04:10:00.000Z', 'UTC')).toBe('sam. 12 déc., 04:10');
  });

  it('respecte le fuseau horaire demandé', () => {
    expect(formatEntryDate('2026-12-14T18:30:00.000Z', 'Asia/Tokyo')).toBe('mar. 15 déc., 03:30');
  });
});
