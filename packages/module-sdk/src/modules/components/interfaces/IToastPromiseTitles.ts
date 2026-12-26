import type { ReactNode } from "react";

/** The titles of a toast that follows a promise. */
export interface IToastPromiseTitles {
  /** While the promise is pending. */
  readonly loading: ReactNode;
  /** Once it fulfils. */
  readonly success: ReactNode;
  /** Once it rejects. */
  readonly error: ReactNode;
}
