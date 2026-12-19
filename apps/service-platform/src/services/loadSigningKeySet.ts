import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "./internalError.ts";
import type { ISigningKeyRow } from "../interfaces/ISigningKeyRow.ts";
import type { ISigningKeySet } from "../interfaces/ISigningKeySet.ts";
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
  reload: "cached" | "reload" = "cached",
): Promise<IResult<ISigningKeySet, IRequestError>> {
  const now = Date.now();
  const cache = useSigningKeyCache();
  const lifetime = Math.min(usePlatformConfig().durations.jwksMaxAge / 2, LONGEST_CACHE_MS);
  const cached = cache.read();
  const current =
    reload === "cached" && cached !== undefined && now - cached.loadedAt < lifetime
      ? cached.rows
      : await listSigningKeys(useDatabase());
  if (current !== cached?.rows) cache.write({ rows: current, loadedAt: now });
  const decide = (rows: readonly ISigningKeyRow[]): ISigningKeySet | undefined =>
    rows.length === 0
      ? undefined
      : signingKeySetOf({
          rows,
          now,
          rotationMs: usePlatformConfig().durations.signingKeyRotation,
          jwksMaxAgeMs: usePlatformConfig().durations.jwksMaxAge,
        });
  const set = decide(current);
  if (set !== undefined && !set.isRotationDue) return ok(set);
  const rows = await rotateSigningKeys(now);
  if (!rows.isOk) return rows;
  cache.write({ rows: rows.value, loadedAt: now });
  const rotated = decide(rows.value);
  if (rotated === undefined) return err(internalError("No signing key could be created."));
  return ok(rotated);
}
