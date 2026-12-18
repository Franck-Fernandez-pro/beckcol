import * as React from 'react';
import { cn } from '@/lib/utils';
import { TextInput } from 'react-native';

// Sans interligne : sur iOS, un lineHeight décale le texte saisi ou fait passer à la ligne une valeur longue.
function Input({ className, ...props }: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      className={cn(
        'min-h-12 rounded-lg border border-input bg-card px-4 py-0 font-sans text-[17px] text-foreground focus:border-ring',
        props.editable === false && 'opacity-50',
        className
      )}
      placeholderTextColorClassName="accent-muted-foreground"
      {...props}
    />
  );
}

export { Input };
