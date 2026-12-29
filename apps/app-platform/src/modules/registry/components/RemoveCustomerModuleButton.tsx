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
import { useModuleRemoved } from "../hooks/useModuleRemoved.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useRemoveCustomerModule } from "../hooks/useRemoveCustomerModule.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";

/**
 * Removes a customer module after a confirmation, and goes back to the list.
 *
 * @param props The module as read.
 * @returns The button with its confirmation.
 */
export function RemoveCustomerModuleButton({ module }: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const remove = useRemoveCustomerModule(useActionFailed());
  const handleRemoved = useModuleRemoved();
  const [isConfirming, setIsConfirming] = useState(false);
  const name = module.name ?? module.slug ?? "";
  const handleConfirm = (event: MouseEvent<HTMLButtonElement>): void => {
    // Stays open until the platform answered.
    event.preventDefault();
    remove.mutate(module, { onSuccess: () => handleRemoved(name), onError: () => setIsConfirming(false) });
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
          <AlertDialogDescription>{t.fixed("modulesRemoveDescription")}</AlertDialogDescription>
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
