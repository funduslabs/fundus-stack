import type { ReactNode } from "react";
/** Props of `WriteRefusal`. */
export interface IWriteRefusalProps {
  /** The alert's title: `Not saved`, `Not assigned`. */
  readonly title: ReactNode;
  /** The refusal of the API, or none. */
  readonly error: Error | null;
  /** Classes of the alert, e.g. its margin. */
  readonly className?: string;
}
