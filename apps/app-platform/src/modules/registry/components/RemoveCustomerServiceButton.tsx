import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from "@fundusstack/module-sdk/components";
import { Trash2 } from "lucide-react";
import { type JSX, type MouseEvent, useState } from "react";
import { useActionFailed } from "../hooks/useActionFailed.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useRemoveCustomerService } from "../hooks/useRemoveCustomerService.ts";
import { useRemoved } from "../hooks/useRemoved.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";

/**
 * Removes a customer service after a confirmation, and goes back to the list.
 *
 * @param props The service as read.
 * @returns The button with its confirmation.
 */
export function RemoveCustomerServiceButton({ service }: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const remove = useRemoveCustomerService(useActionFailed());
  const handleRemoved = useRemoved();
  const [isConfirming, setIsConfirming] = useState(false);
  const name = service.name ?? service.slug ?? "";
  const handleConfirm = (event: MouseEvent<HTMLButtonElement>): void => {
    // Stays open until the platform answered.
    event.preventDefault();
    remove.mutate(service, { onSuccess: () => handleRemoved(name), onError: () => setIsConfirming(false) });
  };
  return (
    <AlertDialog open={isConfirming} onOpenChange={setIsConfirming}>
      <Button variant="danger" onClick={() => setIsConfirming(true)}>
        <Trash2 aria-hidden />
        {t.fixed("remove")}
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("removeTitle", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t.fixed("removeDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t.fixed("cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" disabled={remove.isPending} onClick={handleConfirm}>
            {t.fixed("remove")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
