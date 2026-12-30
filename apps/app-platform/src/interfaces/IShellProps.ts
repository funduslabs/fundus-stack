import type { ReactNode } from "react";

/** Props of `Shell`. */
export interface IShellProps {
  /** What the top bar shows at its right before the user menu, e.g. the notifications. */
  readonly actions?: ReactNode;
  /** The dialogs above every page, e.g. the user's account. */
  readonly dialogs?: ReactNode;
}
