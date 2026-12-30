import type { ReactNode } from "react";

/** Props of `AuthLoading`. */
export interface IAuthLoadingProps {
  /** What is loading, as the title, and announced to screen readers. */
  readonly label: string;
  /** Why it could not be loaded; shown in place of the placeholders. */
  readonly error?: string;
  /** Placeholders in the shape of the screen that loads. */
  readonly children: ReactNode;
}
