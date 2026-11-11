import { useTranslation as useUiTranslation } from "@/i18n";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function LegacyBoardSendNotice({ onDiscard }: { onDiscard: () => void }) {
  const { t: uiT } = useUiTranslation();
  return <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button size="sm" variant="outline">{uiT("messages.discardSavedDeliveryRecord_d4e26c37b1")}</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{uiT("messages.discardSavedDeliveryRecord_d41005ee30")}</AlertDialogTitle>
        <AlertDialogDescription>{uiT("messages.firstCheckActivityDiscarding_a333dfb118")}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{uiT("messages.keepRecord_562a1cd235")}</AlertDialogCancel>
        <AlertDialogAction onClick={onDiscard}>{uiT("messages.discardRecord_de3035c741")}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
