import type { ReactNode } from "react";

/** Props of `Shell`. */
export interface IShellProps {
  /** What the top bar shows at its right before the user menu, e.g. the notifications. */
  readonly actions?: ReactNode;
}
