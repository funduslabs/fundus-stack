import type { IListVisibility } from "../../../interfaces/IListVisibility.ts";

/**
 * Teams of which the caller may see some.
 */
export interface IVisibleTeamIdsArgs {
  /** Ids of the teams. */
  readonly teamIds: readonly string[];
  /** Which teams the caller may see, as `lookupListVisibility` found out. */
  readonly visibility: IListVisibility;
}
