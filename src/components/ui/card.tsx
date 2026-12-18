import * as React from 'react';
import { cn } from '@/lib/utils';
import { View } from 'react-native';

/** Carte BeckCol : fond card, bordure fine, rayon 12 pt, sans ombre. */
function Card({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <View
      className={cn('overflow-hidden rounded-lg border border-border bg-card', className)}
      {...props}
    />
  );
}

export { Card };
