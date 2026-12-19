import { inArray } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Deletes retired signing keys by id.
 */
export async function deleteSigningKeys(
  transaction: IPlatformTransaction,
  ids: readonly string[],
): Promise<void> {
  if (ids.length === 0) return;
  await transaction.delete(signingKey).where(inArray(signingKey.id, [...ids]));
}
