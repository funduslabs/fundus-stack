import type { ReactNode } from "react";
import type { IToastVariant } from "./IToastVariant.ts";

/** What a caller may say about a toast besides its title. */
export interface IToastOptions {
  /** Replaces the toast with this id instead of adding one. */
  readonly id?: string;
  /** Further detail below the title. */
  readonly description?: ReactNode;
  /** One button in the toast; choosing it dismisses the toast. */
  readonly action?: {
    /** Text of the button. */
    readonly label: string;
    /** Runs when the button is chosen. */
    readonly onClick: () => void;
  };
  /** The kind of toast, which picks its icon; `default` has none. */
  readonly variant?: IToastVariant;
  /** Milliseconds until the toast closes; `Infinity` keeps it open. */
  readonly duration?: number;
}
