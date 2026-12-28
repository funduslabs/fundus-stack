import type { MouseEvent } from "react";

/** How the row of a user, team or service account opens the drawer. */
export interface ISelectablePrincipal {
  /** Whether its details are open. */
  readonly isSelected: boolean;
  /** Opens the details instead of following the link; a click for a new tab still follows it. */
  readonly handleClick: (event: MouseEvent) => void;
}
