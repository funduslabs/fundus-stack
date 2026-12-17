import type { BuiltInRoleName } from "./BuiltInRoleName.ts";

/**
 * Names a built-in role of the tenant.
 */
export interface BuiltInRoleInput {
  /** `owner`, `admin` or `member`. */
  readonly builtIn: BuiltInRoleName;
}
