import { type IResult, ok } from "@fundusstack/core";
import { keyRingOf } from "./keyRingOf.ts";
import { installationKeyOwner } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";
import { runTransaction } from "../repositories/runTransaction.ts";
import { sql } from "drizzle-orm";
import { createSigningKey } from "./createSigningKey.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import type { SigningKeyRow } from "../interfaces/SigningKeyRow.ts";
import { deleteSigningKeys } from "../repositories/deleteSigningKeys.ts";
import { insertSigningKey } from "../repositories/insertSigningKey.ts";
import { listSigningKeys } from "../repositories/listSigningKeys.ts";
import { signingKeyLockKey } from "../constants/signingKeyLockKey.ts";
import { signingKeySetOf } from "./signingKeySetOf.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Creates the first or the next signing key when it is due and deletes
 * keys that left the JWKS, under an advisory lock so that replicas doing
 * this at the same time create one key. Returns the keys afterwards; a key
 * that cannot be encrypted rolls back.
 */
export async function rotateSigningKeys(
  context: SigningContext,
  now: number,
): Promise<IResult<SigningKeyRow[], RequestError>> {
  const ring = await keyRingOf(installationKeyOwner);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  return runTransaction(useDatabase(), async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${signingKeyLockKey})`);
    const rows = await listSigningKeys(transaction);
    const set =
      rows.length === 0
        ? undefined
        : signingKeySetOf({
            rows,
            now,
            rotationMs: usePlatformConfig().durations.signingKeyRotation,
            jwksMaxAgeMs: usePlatformConfig().durations.jwksMaxAge,
          });
    if (set !== undefined && !set.rotationDue) return ok(rows);
    const created = await createSigningKey(keyRing, new Date(now));
    if (!created.isOk) return created;
    await insertSigningKey(transaction, created.value);
    await deleteSigningKeys(
      transaction,
      (set?.retired ?? []).map((row) => row.id),
    );
    return ok(await listSigningKeys(transaction));
  });
}
