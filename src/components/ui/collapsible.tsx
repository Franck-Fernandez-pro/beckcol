import { Icon } from '@/components/ui/icon';
import * as CollapsiblePrimitive from '@rn-primitives/collapsible';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react-native';
import * as React from 'react';

// @rn-primitives/collapsible n'exporte pas son contexte : l'état ouvert est gardé ici pour le chevron.
const OpenContext = React.createContext(false);

function Collapsible({
  defaultOpen = false,
  ...props
}: Omit<React.ComponentProps<typeof CollapsiblePrimitive.Root>, 'open' | 'onOpenChange'>) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <OpenContext value={open}>
      <CollapsiblePrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </OpenContext>
  );
}

const CollapsibleTrigger = CollapsiblePrimitive.Trigger;

const CollapsibleContent = CollapsiblePrimitive.Content;

function CollapsibleChevron({ className }: { className?: string }) {
  const open = React.use(OpenContext);
  return <Icon as={open ? ChevronUpIcon : ChevronDownIcon} className={className} />;
}

export { Collapsible, CollapsibleChevron, CollapsibleContent, CollapsibleTrigger };
