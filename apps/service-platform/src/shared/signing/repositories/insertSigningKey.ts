import type { PlatformTransaction } from "../../database/interfaces/PlatformTransaction.ts";
import type { NewSigningKey } from "../interfaces/NewSigningKey.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Stores a new signing key.
 */
export async function insertSigningKey(
  transaction: PlatformTransaction,
  input: NewSigningKey,
): Promise<void> {
  await transaction.insert(signingKey).values(input);
}
