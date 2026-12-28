import type { IRole } from "@fundusstack/platform-sdk";

/** Props of `RolePermissionCount`. */
export interface IRolePermissionCountProps {
  /** The role, as the list of roles reads it. */
  readonly role: IRole;
  /** Whether the tag says "5 Permissions" instead of "5", outside of a column that says it. */
  readonly isLabelled?: boolean;
}
