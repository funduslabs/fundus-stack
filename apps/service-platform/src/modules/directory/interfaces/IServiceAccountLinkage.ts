import type { IAccessLinkage } from "./IAccessLinkage.ts";

/**
 * The requested relationships of one service account, and the ids of the
 * users, teams, roles and permissions they name, to include once each.
 */
export interface IServiceAccountLinkage extends IAccessLinkage {
  /** Ids of the users named: the owner. */
  readonly userIds: readonly string[];
  /** Ids of the teams the service account is a member of. */
  readonly teamIds: readonly string[];
}
