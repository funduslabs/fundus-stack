import type { IRole } from "@fundusstack/platform-sdk";

/** Props of `SearchableRoles`. */
export interface ISearchableRolesProps {
  /** All roles, the built-in ones first; `undefined` while they are read. */
  readonly roles: readonly IRole[] | undefined;
}
