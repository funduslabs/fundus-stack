import type { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link AlertDialogAction}. */
export interface IAlertDialogActionProps extends ComponentProps<typeof AlertDialogPrimitive.Action> {
  /** `danger` for an action that deletes or cannot be undone; `primary` by default. */
  readonly variant?: "primary" | "danger";
}
