import type { IIconButtonProps } from "./IIconButtonProps.ts";

/** Props of {@link CopyButton}. */
export interface ICopyButtonProps extends Omit<IIconButtonProps, "icon" | "label" | "onClick" | "onCopy"> {
  /** Text written to the clipboard. */
  readonly value: string;
  /** Accessible name of the button; "Copy" in the page's language by default. */
  readonly label?: string;
  /** Accessible name and announcement after copying; "Copied" in the page's language by default. */
  readonly copiedLabel?: string;
  /** Announced when the clipboard is unavailable or access is denied; "Could not copy" in the page's language by default. */
  readonly failedLabel?: string;
  /** Called after the value was written to the clipboard. */
  readonly onCopied?: (value: string) => void;
}
