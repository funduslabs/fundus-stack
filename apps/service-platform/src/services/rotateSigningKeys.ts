import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { keyRingOf } from "./keyRingOf.ts";
import { INSTALLATION_KEY_OWNER } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTransaction } from "../repositories/runTransaction.ts";
import { sql } from "drizzle-orm";
import { createSigningKey } from "./createSigningKey.ts";
import type { ISigningKeyRow } from "../interfaces/ISigningKeyRow.ts";
import { deleteSigningKeys } from "../repositories/deleteSigningKeys.ts";
import { insertSigningKey } from "../repositories/insertSigningKey.ts";
import { listSigningKeys } from "../repositories/listSigningKeys.ts";
import { SIGNING_KEY_LOCK_KEY } from "../constants/SIGNING_KEY_LOCK_KEY.ts";
import { signingKeySetOf } from "./signingKeySetOf.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Creates the first or the next signing key when it is due and deletes
 * keys that left the JWKS, under an advisory lock so that replicas doing
 * this at the same time create one key. Returns the keys afterwards; a key
 * that cannot be encrypted rolls back.
 *
 * @param now - The current time in milliseconds since the epoch.
 * @returns The stored keys, or the error of the key ring or the encryption.
 */
export async function rotateSigningKeys(now: number): Promise<IResult<ISigningKeyRow[], IRequestError>> {
  const ring = await keyRingOf(INSTALLATION_KEY_OWNER);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  return runTransaction(useDatabase(), async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${SIGNING_KEY_LOCK_KEY})`);
    const rows = await listSigningKeys(transaction);
    const set = signingKeySetOf({
      rows,
      now,
      rotationMs: usePlatformConfig().durations.signingKeyRotation,
      jwksMaxAgeMs: usePlatformConfig().durations.jwksMaxAge,
    });
    if (set !== undefined && !set.isRotationDue) return ok(rows);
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
