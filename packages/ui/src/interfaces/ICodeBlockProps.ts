import type { ComponentProps } from "react";

export interface ICodeBlockProps extends Omit<ComponentProps<"pre">, "children"> {
  code: string;
  /** Shows a copy button in the corner. */
  isCopyable?: boolean;
  copyLabel?: string;
}
