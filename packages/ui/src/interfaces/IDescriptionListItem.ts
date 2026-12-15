import type { ReactNode } from "react";

export interface IDescriptionListItem {
  term: ReactNode;
  details: ReactNode;
  /** Defaults to the index; pass one when the list can change. */
  key?: string;
}
