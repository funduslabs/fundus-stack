import type { IPrincipalRole } from "./IPrincipalRole.ts";

/** What a user or service account is given, directly or by a team; without the built-in `member`, which every active user holds. */
export interface IPrincipalAccess {
  /** The roles, each once. */
  readonly roles: readonly IPrincipalRole[];
  /** Ids of the permissions given without a role. */
  readonly permissionIds: readonly string[];
}
