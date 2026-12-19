import { ZED_TOKEN_TABLES } from "../constants/ZED_TOKEN_TABLES.ts";

/**
 * The table that stores the ZedToken of a resource of a SpiceDB object type.
 *
 * @param type - The object type, e.g. `user`.
 * @returns The table's name, or `undefined` for a type without stored tokens.
 */
export function zedTokenTableOf(type: string): string | undefined {
  return Object.entries(ZED_TOKEN_TABLES).find(([key]) => key === type)?.[1];
}
