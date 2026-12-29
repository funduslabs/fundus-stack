import type { components } from "../../../generated/v1.ts";

/** A role of the organisation (`roles`): its id, its attributes and its permissions. */
export type IRole = {
  readonly id: string;
  /** The ids of the permissions the role confers; the built-in `owner` confers all of them. */
  readonly permissionIds?: readonly string[];
} & Readonly<components["schemas"]["RolesAttributes"]>;
