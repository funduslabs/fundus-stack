import type { IRole } from "@fundusstack/platform-sdk";

/** Props of `RoleAssignees`. */
export interface IRoleAssigneesProps {
  /** The role, as the list of roles reads it. */
  readonly role: IRole;
}
