import * as React from 'react';
import { cn } from '@/lib/utils';
import { TextInput } from 'react-native';

/** Champ d'une ligne : hauteur minimale 44 pt, bordure ring au focus. */
function Input({ className, ...props }: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      className={cn(
        'min-h-12 rounded-lg border border-input bg-card px-4 py-0 font-sans text-body leading-5 text-foreground focus:border-ring',
        props.editable === false && 'opacity-50',
        className
      )}
      placeholderTextColorClassName="accent-muted-foreground"
      {...props}
    />
  );
}

export { Input };
