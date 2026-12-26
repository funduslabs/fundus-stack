import type { ReactNode } from "react";

/** One term and its details in a `DescriptionList`. */
export interface IDescriptionListItem {
  /** What is described, e.g. "Created". */
  readonly term: ReactNode;
  /** Its value, e.g. a date. */
  readonly details: ReactNode;
  /** Defaults to the index; pass one when the list can change. */
  readonly key?: string;
}
