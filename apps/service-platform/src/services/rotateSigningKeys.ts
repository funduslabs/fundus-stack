import { installationKeyOwner } from "@fundusstack/secrets";
import { sql } from "drizzle-orm";
import { createSigningKey } from "./createSigningKey.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import type { SigningKeyRow } from "../interfaces/SigningKeyRow.ts";
import { deleteSigningKeys } from "../repositories/deleteSigningKeys.ts";
import { insertSigningKey } from "../repositories/insertSigningKey.ts";
import { listSigningKeys } from "../repositories/listSigningKeys.ts";
import { signingKeyLockKey } from "../constants/signingKeyLockKey.ts";
import { signingKeySetOf } from "./signingKeySetOf.ts";

/**
 * Creates the first or the next signing key when it is due and deletes
 * keys that left the JWKS, under an advisory lock so that replicas doing
 * this at the same time create one key. Returns the keys afterwards.
 */
export async function rotateSigningKeys(context: SigningContext, now: number): Promise<SigningKeyRow[]> {
  const keyRing = await context.dataKeys.keyRingOf(installationKeyOwner);
  return context.database.transaction(async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${signingKeyLockKey})`);
    const rows = await listSigningKeys(transaction);
    const set =
      rows.length === 0
        ? undefined
        : signingKeySetOf({
            rows,
            now,
            rotationMs: context.config.durations.signingKeyRotation,
            jwksMaxAgeMs: context.config.durations.jwksMaxAge,
          });
    if (set !== undefined && !set.rotationDue) return rows;
    await insertSigningKey(transaction, await createSigningKey(keyRing, new Date(now)));
    await deleteSigningKeys(
      transaction,
      (set?.retired ?? []).map((row) => row.id),
    );
    return listSigningKeys(transaction);
  });
}
