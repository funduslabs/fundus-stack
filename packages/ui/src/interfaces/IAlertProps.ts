import { type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import type { alertVariants } from "../services/alertVariants.ts";

export interface IAlertProps
  extends Omit<ComponentProps<"div">, "title">, VariantProps<typeof alertVariants> {
  title?: ReactNode;
  /** Replace the default icon, or `null` for none. */
  icon?: ReactNode;
  actions?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Accessible name of the close button; "Dismiss" in the page's language by default. */
  dismissLabel?: string;
}
