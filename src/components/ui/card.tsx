import * as React from 'react';
import { cn } from '@/lib/utils';
import { View } from 'react-native';

function Card({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <View
      className={cn('overflow-hidden rounded-lg border border-border bg-card', className)}
      {...props}
    />
  );
}

export { Card };
