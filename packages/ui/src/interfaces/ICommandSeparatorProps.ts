import type { ComponentProps } from "react";

/** Props of {@link CommandSeparator}. */
export interface ICommandSeparatorProps extends ComponentProps<"div"> {
  /** Keep the separator while the user is searching (hidden by default). */
  readonly alwaysRender?: boolean;
}
