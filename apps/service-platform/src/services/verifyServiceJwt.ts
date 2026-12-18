import { createPlatformJwtVerifier, type PlatformJwtClaims } from "@fundusstack/server";
import type { IVerifyServiceJwtArgs } from "../interfaces/IVerifyServiceJwtArgs.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";

/**
 * Verifies a JWT that authenticates a call, with the verifier every service
 * uses (policy § 9.6 (4)), against the published keys. A key this replica
 * has not read yet makes it read the keys once more.
 *
 * @param context - The signing keys.
 * @param args - The token and what it must name.
 * @returns The claims, or `undefined` when the token is refused.
 */
export async function verifyServiceJwt(
  context: SigningContext,
  args: IVerifyServiceJwtArgs,
): Promise<PlatformJwtClaims | undefined> {
  let reload: "cached" | "reload" = "cached";
  const verify = createPlatformJwtVerifier({
    audience: args.audience,
    issuers: {
      issuerOf: (tenantId) =>
        args.tenantId !== undefined && tenantId === args.tenantId ? args.issuer : undefined,
      ...(args.tenantId === undefined ? { operatorIssuer: args.issuer } : {}),
    },
    platformUrl: args.origin,
    jwksRefreshIntervalMs: 0,
    fetchJson: async () => {
      const set = await loadSigningKeySet(context, reload);
      reload = "reload";
      // Without keys the JWT is not valid, as when the lookup failed.
      if (!set.isOk) context.logger.warn("signing keys not loaded", { error: set.error });
      return { keys: set.isOk ? set.value.published.map((row) => row.publicJwk) : [] };
    },
  });
  const verification = await verify(args.token);
  return verification.status === "valid" ? verification.claims : undefined;
}
