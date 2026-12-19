import type { IBuiltInRoleName } from "../../../interfaces/IBuiltInRoleName.ts";

/**
 * How a built-in role of a new organization starts.
 */
export interface IBuiltInRoleDefinition {
  /** Which built-in role. */
  readonly builtIn: IBuiltInRoleName;
  /** Its name. */
  readonly name: string;
  /** Its description. */
  readonly description: string;
  /** Its initial permissions; none stored for `owner`, which holds all. */
  readonly permissionIds: readonly string[];
}
