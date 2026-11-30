import { inArray } from "drizzle-orm";
import type { PlatformTransaction } from "../../database/interfaces/PlatformTransaction.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Deletes retired signing keys by id.
 */
export async function deleteSigningKeys(
  transaction: PlatformTransaction,
  ids: readonly string[],
): Promise<void> {
  if (ids.length === 0) return;
  await transaction.delete(signingKey).where(inArray(signingKey.id, [...ids]));
}
