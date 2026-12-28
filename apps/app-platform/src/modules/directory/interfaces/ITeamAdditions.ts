import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** What a new team gets right after it was created. */
export interface ITeamAdditions {
  /** Its first members, users and service accounts. */
  readonly members: readonly IPrincipalReference[];
  /** The ids of the roles given to it. */
  readonly roleIds: readonly string[];
}
