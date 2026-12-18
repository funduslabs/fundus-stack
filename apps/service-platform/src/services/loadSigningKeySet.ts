import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { internalError } from "./internalError.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import type { SigningKeySet } from "../interfaces/SigningKeySet.ts";
import { listSigningKeys } from "../repositories/listSigningKeys.ts";
import { rotateSigningKeys } from "./rotateSigningKeys.ts";
import { signingKeySetOf } from "./signingKeySetOf.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useSigningKeyCache } from "../clients/useSigningKeyCache.ts";

/** Longest time a replica uses the keys it read before it reads them again. */
const LONGEST_CACHE_MS = 30_000;

/**
 * The signing keys now: read from the table at most every half
 * `jwksMaxAge` (30 seconds at most), with the first or the next key
 * created when it is due. `reload` reads them again at once, for a JWT
 * whose key this replica has not seen yet.
 */
export async function loadSigningKeySet(
  context: SigningContext,
  reload: "cached" | "reload" = "cached",
): Promise<IResult<SigningKeySet, RequestError>> {
  const now = Date.now();
  const cache = useSigningKeyCache();
  const lifetime = Math.min(usePlatformConfig().durations.jwksMaxAge / 2, LONGEST_CACHE_MS);
  if (reload === "reload" || cache.rows === undefined || now - cache.loadedAt >= lifetime) {
    cache.rows = await listSigningKeys(useDatabase());
    cache.loadedAt = now;
  }
  const decide = (rows: NonNullable<typeof cache.rows>): SigningKeySet | undefined =>
    rows.length === 0
      ? undefined
      : signingKeySetOf({
          rows,
          now,
          rotationMs: usePlatformConfig().durations.signingKeyRotation,
          jwksMaxAgeMs: usePlatformConfig().durations.jwksMaxAge,
        });
  const set = decide(cache.rows);
  if (set !== undefined && !set.rotationDue) return ok(set);
  const rows = await rotateSigningKeys(context, now);
  if (!rows.isOk) return rows;
  cache.rows = rows.value;
  cache.loadedAt = now;
  const rotated = decide(cache.rows);
  if (rotated === undefined) return err(internalError("No signing key could be created."));
  return ok(rotated);
}
