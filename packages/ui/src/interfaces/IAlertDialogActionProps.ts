import type { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface IAlertDialogActionProps extends ComponentProps<typeof AlertDialogPrimitive.Action> {
  readonly variant?: "primary" | "danger";
}
