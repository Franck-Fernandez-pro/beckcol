import { View, type ViewProps } from 'react-native';

import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

function Badge({ className, ...props }: ViewProps) {
  return (
    <TextClassContext.Provider value="text-caption font-medium text-muted-foreground">
      <View
        className={cn('min-h-6 flex-row items-center rounded-full bg-muted px-2.5', className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Badge };
