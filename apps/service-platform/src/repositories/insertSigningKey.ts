import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import type { INewSigningKey } from "../interfaces/INewSigningKey.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Stores a new signing key.
 */
export async function insertSigningKey(
  transaction: IPlatformTransaction,
  input: INewSigningKey,
): Promise<void> {
  await transaction.insert(signingKey).values(input);
}
