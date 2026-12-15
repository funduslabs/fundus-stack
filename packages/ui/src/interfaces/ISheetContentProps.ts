import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { SHEET_SIDES } from "../constants/SHEET_SIDES.ts";

export interface ISheetContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  readonly side?: keyof typeof SHEET_SIDES;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  readonly closeLabel?: string;
  readonly isCloseHidden?: boolean;
}
