import type { ReactNode } from "react";
import type { IToastOptions } from "./IToastOptions.ts";
import type { IToastVariant } from "./IToastVariant.ts";

/** A toast the `Toaster` renders. */
export interface IToast extends IToastOptions {
  /** Identifies the toast; raising one with the same id replaces it. */
  readonly id: string;
  /** What happened, in one line. */
  readonly title: ReactNode;
  /** Picks the icon. */
  readonly variant: IToastVariant;
  /** False once dismissed, while the exit animation still runs. */
  readonly isOpen: boolean;
}
