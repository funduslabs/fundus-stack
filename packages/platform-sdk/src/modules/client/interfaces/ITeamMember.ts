import type { ITeamMemberAccess } from "./ITeamMemberAccess.ts";

/** A member of a team: a user or a service account. */
export interface ITeamMember {
  /** `users` or `service-accounts`. */
  readonly type: "users" | "service-accounts";
  /** The id of the user or service account. */
  readonly id: string;
  /** Its roles and permissions; only with `platform.view_access`. */
  readonly access?: ITeamMemberAccess;
}
