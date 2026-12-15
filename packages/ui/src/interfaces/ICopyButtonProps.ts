import type { IIconButtonProps } from "./IIconButtonProps.ts";

export interface ICopyButtonProps extends Omit<IIconButtonProps, "icon" | "label" | "onClick" | "onCopy"> {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name of the button; "Copy" in the page's language by default. */
  label?: string;
  /** Accessible name and announcement after copying; "Copied" in the page's language by default. */
  copiedLabel?: string;
  /** Announced when the clipboard is unavailable or access is denied; "Could not copy" in the page's language by default. */
  failedLabel?: string;
  /** Called after the value was written to the clipboard. */
  onCopied?: (value: string) => void;
}
