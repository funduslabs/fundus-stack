import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX, MouseEvent } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleRiskDialogProps } from "../interfaces/IModuleRiskDialogProps.ts";

/**
 * Points out the risk of a customer module before it is registered or its
 * URL changes (note "Module federation", Trust): it runs with the session of
 * every user of the organization, and its server can change its code at any
 * time. Nothing is sent before it is confirmed.
 *
 * @param props The form whose sending waits for it.
 * @returns The confirmation.
 */
export function ModuleRiskDialog({ form }: IModuleRiskDialogProps): JSX.Element {
  const { isConfirmingRisk, isPending, confirmRisk, cancelRisk } = form;
  const t = useRegistryText();
  const handleConfirm = (event: MouseEvent<HTMLButtonElement>): void => {
    // Stays open until the platform answered.
    event.preventDefault();
    confirmRisk();
  };
  return (
    <AlertDialog open={isConfirmingRisk} onOpenChange={(isOpen) => !isOpen && !isPending && cancelRisk()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.fixed("modulesRiskTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t.fixed("modulesRiskSession")}</AlertDialogDescription>
        </AlertDialogHeader>
        <p className="text-base">{t.fixed("modulesRiskCode")}</p>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t.fixed("cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" disabled={isPending} onClick={handleConfirm}>
            {t.fixed("modulesRiskConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
