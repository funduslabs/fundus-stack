import type { ComponentProps } from "react";

export interface ICommandSeparatorProps extends ComponentProps<"div"> {
  /** Keep the separator while the user is searching (hidden by default). */
  readonly alwaysRender?: boolean;
}
