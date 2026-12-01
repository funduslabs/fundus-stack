import { createLocalJWKSet, errors, jwtVerify } from "jose";
import type { PlatformJwtClaims } from "./interfaces/PlatformJwtClaims.ts";
import type { SigningContext } from "./interfaces/SigningContext.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";

/**
 * Verifies a JWT the platform signed (signature against the published
 * keys, RS256, expiry) and returns its claims, or `undefined`. A key this
 * replica has not read yet makes it read the keys once more.
 */
export async function verifyPlatformJwt(
  context: SigningContext,
  token: string,
): Promise<PlatformJwtClaims | undefined> {
  try {
    return await verifyWith(context, token, "cached");
  } catch (error) {
    if (!(error instanceof errors.JWKSNoMatchingKey)) return undefined;
    return verifyWith(context, token, "reload").catch(() => undefined);
  }
}

/** Verifies against the keys, read from the cache or the table. */
async function verifyWith(
  context: SigningContext,
  token: string,
  reload: "cached" | "reload",
): Promise<PlatformJwtClaims> {
  const { published } = await loadSigningKeySet(context, reload);
  const keys = createLocalJWKSet({ keys: published.map((row) => ({ ...row.publicJwk })) });
  const { payload } = await jwtVerify(token, keys, { algorithms: ["RS256"] });
  return payload;
}
