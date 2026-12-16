import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge doit connaître le thème de global.css pour fusionner les classes correctement.
const twMerge = extendTailwindMerge({
  override: {
    classGroups: {
      // font-medium, font-semibold et font-bold sont des familles Inter (une par graisse), pas des graisses.
      'font-weight': [{ font: ['thin', 'extralight', 'light', 'normal', 'extrabold', 'black'] }],
    },
  },
  extend: {
    classGroups: {
      'font-family': [{ font: ['sans', 'medium', 'semibold', 'bold'] }],
    },
    theme: {
      text: [
        'large-title',
        'title-1',
        'value',
        'title-2',
        'title-3',
        'body',
        'subheadline',
        'footnote',
        'caption',
      ],
      radius: ['dialog'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
