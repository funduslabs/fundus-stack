import type { ComponentProps } from "react";

/** Props of {@link CodeBlock}. */
export interface ICodeBlockProps extends Omit<ComponentProps<"pre">, "children"> {
  /** The code to show, as plain text. */
  readonly code: string;
  /** Shows a copy button in the corner. */
  readonly isCopyable?: boolean;
  /** Accessible name of the copy button; "Copy" in the page's language by default. */
  readonly copyLabel?: string;
}
