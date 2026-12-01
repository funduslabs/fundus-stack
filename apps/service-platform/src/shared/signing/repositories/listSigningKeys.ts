import { asc } from "drizzle-orm";
import type { PlatformDatabase } from "../../database/interfaces/PlatformDatabase.ts";
import type { PlatformTransaction } from "../../database/interfaces/PlatformTransaction.ts";
import type { SigningKeyRow } from "../interfaces/SigningKeyRow.ts";
import { signingKey } from "../tables/signingKey.ts";

/**
 * Reads every signing key, oldest first.
 */
export function listSigningKeys(database: PlatformDatabase | PlatformTransaction): Promise<SigningKeyRow[]> {
  return database.select().from(signingKey).orderBy(asc(signingKey.createdAt), asc(signingKey.id));
}
