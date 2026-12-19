import type { IBuiltInRoleName } from "./IBuiltInRoleName.ts";

/**
 * Names a built-in role of the tenant.
 */
export interface IFindBuiltInRoleArgs {
  /** `owner`, `admin` or `member`. */
  readonly builtIn: IBuiltInRoleName;
}
