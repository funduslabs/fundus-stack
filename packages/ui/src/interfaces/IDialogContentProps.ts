import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { DIALOG_SIZES } from "../constants/DIALOG_SIZES.ts";

/** Props of {@link DialogContent}. */
export interface IDialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** The width of the dialog; `md` by default. */
  readonly size?: keyof typeof DIALOG_SIZES;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  readonly closeLabel?: string;
  /** Hides the close button in the corner, e.g. when the footer has its own. */
  readonly isCloseHidden?: boolean;
}
