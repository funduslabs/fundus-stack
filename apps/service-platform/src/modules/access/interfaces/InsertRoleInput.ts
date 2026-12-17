import type { BuiltInRoleName } from "../../../interfaces/BuiltInRoleName.ts";

/**
 * A role to store.
 */
export interface InsertRoleInput {
  /** Id. */
  readonly id: string;
  /** Name, unique in the tenant. */
  readonly name: string;
  /** Description; empty when not set. */
  readonly description: string;
  /** The built-in role it is, or null for a custom role. */
  readonly builtIn: BuiltInRoleName | null;
}
