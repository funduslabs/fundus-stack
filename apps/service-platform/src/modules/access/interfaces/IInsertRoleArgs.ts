import type { IBuiltInRoleName } from "../../../interfaces/IBuiltInRoleName.ts";

/**
 * A role to store.
 */
export interface IInsertRoleArgs {
  /** Id. */
  readonly id: string;
  /** Name, unique in the tenant. */
  readonly name: string;
  /** Description; empty when not set. */
  readonly description: string;
  /** The built-in role it is, or null for a custom role. */
  readonly builtIn: IBuiltInRoleName | null;
}
