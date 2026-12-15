import type { ReactNode } from "react";

export interface IDescriptionListItem {
  readonly term: ReactNode;
  readonly details: ReactNode;
  /** Defaults to the index; pass one when the list can change. */
  readonly key?: string;
}
