import { View } from 'react-native';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Text } from '@/components/ui/text';

type DeleteEntryDialogProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteEntryDialog({ open, onCancel, onConfirm }: DeleteEntryDialogProps) {
  return (
    // Pas d'onOpenChange : « Supprimer » le déclenche aussi, avant son onPress.
    <AlertDialog open={open}>
      <AlertDialogContent className="mx-4 gap-4 self-stretch bg-card px-5 pb-5 pt-6">
        <View className="gap-2">
          <AlertDialogTitle className="text-title-3 font-semibold">
            Supprimer définitivement cette entrée ?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-subheadline text-muted-foreground">
            Elle disparaîtra de BeckCol. Cette action est irréversible.
          </AlertDialogDescription>
        </View>
        <AlertDialogFooter className="flex-row gap-2.5">
          <AlertDialogCancel className="min-h-12 flex-1 bg-card" onPress={onCancel}>
            <Text className="font-medium">Annuler</Text>
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="min-h-12 flex-1" onPress={onConfirm}>
            <Text>Supprimer</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
