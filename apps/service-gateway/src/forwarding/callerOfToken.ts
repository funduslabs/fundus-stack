import type { ILogCaller } from "@fundusstack/server-sdk/http";

/**
 * Who calls, by the claims of the product JWT `service-platform` minted for
 * an admitted call, only for the log entries of the request (policy
 * § 9.6 (5)). The gateway does not verify it: the product does.
 *
 * @param token - The compact product JWT; a payload that is no JSON throws.
 * @returns Its `sub`, `tenantId` and the `sub` of its `act`, each absent or empty when the JWT lacks it.
 */
export function callerOfToken(token: string): ILogCaller {
  const claims: unknown = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"));
  const sub = claimOf(claims, "sub");
  const tenantId = claimOf(claims, "tenantId");
  const actor = claimOf(claimOf(claims, "act"), "sub");
  return {
    sub: typeof sub === "string" ? sub : "",
    tenantId: typeof tenantId === "string" ? tenantId : undefined,
    act: typeof actor === "string" ? { sub: actor } : undefined,
  };
}

/** One claim of a JWT, or of an object claim of it; `undefined` when there is none. */
function claimOf(claims: unknown, name: string): unknown {
  return typeof claims === "object" && claims !== null ? Reflect.get(claims, name) : undefined;
}
