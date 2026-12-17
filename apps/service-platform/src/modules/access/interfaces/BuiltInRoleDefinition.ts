import type { BuiltInRoleName } from "../../../interfaces/BuiltInRoleName.ts";

/**
 * How a built-in role of a new organization starts.
 */
export interface BuiltInRoleDefinition {
  /** Which built-in role. */
  readonly builtIn: BuiltInRoleName;
  /** Its name. */
  readonly name: string;
  /** Its description. */
  readonly description: string;
  /** Its initial permissions; none stored for `owner`, which holds all. */
  readonly permissionIds: readonly string[];
}
