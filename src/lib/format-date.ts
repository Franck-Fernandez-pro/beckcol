/** Date de la situation au format de la liste, ex. « lun. 14 déc., 18:30 ». */
export function formatEntryDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(new Date(iso));
}
