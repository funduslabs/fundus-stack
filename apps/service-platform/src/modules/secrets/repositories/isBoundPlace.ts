import { and, eq, type SQL } from "drizzle-orm";
import type { ISecretPlaceName } from "../interfaces/ISecretPlaceName.ts";
import { boundNameColumn } from "./boundNameColumn.ts";
import { boundPathColumn } from "./boundPathColumn.ts";

/**
 * Whether a binding is of the secret at a place, of either store.
 *
 * @param place - The path of the folder and the name.
 * @returns The condition.
 */
export function isBoundPlace(place: ISecretPlaceName): SQL | undefined {
  return and(eq(boundPathColumn(), place.folder), eq(boundNameColumn(), place.name));
}
