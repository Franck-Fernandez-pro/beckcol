import * as React from 'react';
import { cn } from '@/lib/utils';
import { TextInput } from 'react-native';

/** Zone de saisie multiligne : bordure ring au focus, grandit avec Dynamic Type. */
function Textarea({
  className,
  multiline = true,
  ...props
}: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      className={cn(
        'min-h-40 rounded-lg border border-input bg-card px-4 py-3.5 font-sans text-body text-foreground focus:border-ring',
        props.editable === false && 'opacity-50',
        className
      )}
      placeholderTextColorClassName="accent-muted-foreground"
      multiline={multiline}
      textAlignVertical="top"
      {...props}
    />
  );
}

export { Textarea };
