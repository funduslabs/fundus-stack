import { asc } from "drizzle-orm";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import type { ISigningKeyRow } from "../interfaces/ISigningKeyRow.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Reads every signing key, oldest first.
 *
 * @param database - The pool or an open platform transaction to read with.
 * @returns The keys by creation time, ties broken by id.
 */
export function listSigningKeys(
  database: IPlatformDatabase | IPlatformTransaction,
): Promise<ISigningKeyRow[]> {
  return database.select().from(signingKey).orderBy(asc(signingKey.createdAt), asc(signingKey.id));
}
