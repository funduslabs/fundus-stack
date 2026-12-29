import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IConfirmButtonProps } from "../interfaces/IConfirmButtonProps.ts";

/**
 * A button that asks before it acts (`AlertDialog` of `@fundusstack/module-sdk/components`).
 *
 * @param props See {@link IConfirmButtonProps}.
 * @returns The button and its confirmation.
 */
export function ConfirmButton({
  children,
  title,
  description,
  confirm,
  onConfirm,
  variant = "secondary",
  size,
  disabled = false,
  tone = "primary",
  "aria-label": label,
}: IConfirmButtonProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={variant} {...(size ? { size } : {})} disabled={disabled} aria-label={label}>
          {children}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.fixed("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant={tone} onClick={onConfirm}>
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
