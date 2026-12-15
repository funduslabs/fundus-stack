import type { ComponentProps } from "react";

export interface ICodeBlockProps extends Omit<ComponentProps<"pre">, "children"> {
  readonly code: string;
  /** Shows a copy button in the corner. */
  readonly isCopyable?: boolean;
  readonly copyLabel?: string;
}
