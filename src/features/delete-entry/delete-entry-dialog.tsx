import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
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
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer définitivement cette entrée ?</AlertDialogTitle>
          <AlertDialogDescription>
            Elle disparaîtra de BeckCol. Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row">
          <AlertDialogCancel className="flex-1" onPress={onCancel}>
            <Text className="font-medium">Annuler</Text>
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="flex-1" onPress={onConfirm}>
            <Text>Supprimer</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
