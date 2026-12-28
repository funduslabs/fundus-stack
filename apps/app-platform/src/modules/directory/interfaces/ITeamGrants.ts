import type { ILinkage } from "../../../interfaces/ILinkage.ts";

/** What is given to one team directly. */
export interface ITeamGrants {
  /** Its roles, as the relationship lists them. */
  readonly roles: readonly ILinkage[];
  /** Its permissions, as the relationship lists them. */
  readonly permissions: readonly ILinkage[];
}
