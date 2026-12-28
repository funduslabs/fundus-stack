import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { SHEET_SIDES } from "../constants/SHEET_SIDES.ts";

/** Props of {@link SheetContent}. */
export interface ISheetContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** The edge of the window the sheet slides in from; `right` by default. */
  readonly side?: keyof typeof SHEET_SIDES;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  readonly closeLabel?: string;
  /** Hides the close button in the corner, e.g. when the footer has its own. */
  readonly isCloseHidden?: boolean;
  /** Where the sheet is rendered; the end of the page by default. */
  readonly container?: HTMLElement | null | undefined;
}
