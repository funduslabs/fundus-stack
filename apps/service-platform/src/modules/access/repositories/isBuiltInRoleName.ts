import type { IBuiltInRoleName } from "../../../interfaces/IBuiltInRoleName.ts";

/**
 * Whether a `filter[builtIn]` value names a built-in role; other values
 * (`none` among them) match no built-in role by name.
 *
 * @param value - The value of the filter.
 * @returns Whether it is the name of a built-in role.
 */
export function isBuiltInRoleName(value: string): value is IBuiltInRoleName {
  return value === "owner" || value === "admin" || value === "member";
}
