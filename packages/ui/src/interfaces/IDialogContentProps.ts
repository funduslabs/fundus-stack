import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { DIALOG_SIZES } from "../constants/DIALOG_SIZES.ts";

export interface IDialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  readonly size?: keyof typeof DIALOG_SIZES;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  readonly closeLabel?: string;
  readonly isCloseHidden?: boolean;
}
