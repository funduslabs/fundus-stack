import { type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import type { alertVariants } from "../services/alertVariants.ts";

/** Props of {@link Alert}. */
export interface IAlertProps
  extends Omit<ComponentProps<"div">, "title">, VariantProps<typeof alertVariants> {
  /** The heading of the alert, in bold above the text. */
  readonly title?: ReactNode;
  /** Replace the default icon, or `null` for none. */
  readonly icon?: ReactNode;
  /**
   * Buttons below the text, e.g. "Retry", or a `Link` to where the reader goes on. A `Link` anywhere in the
   * alert takes the colour of the text and a chevron by itself: do not give it the accent colour.
   */
  readonly actions?: ReactNode;
  /** Shows a close button. */
  readonly onDismiss?: () => void;
  /** Accessible name of the close button; "Dismiss" in the page's language by default. */
  readonly dismissLabel?: string;
}
