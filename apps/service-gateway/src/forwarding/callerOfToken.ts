import type { ILogCaller } from "@fundusstack/server";

/**
 * Who calls, by the claims of the product JWT `service-platform` minted for
 * an admitted call, only for the log entries of the request (policy
 * § 9.6 (5)). The gateway does not verify it: the product does.
 */
export function callerOfToken(token: string): ILogCaller {
  const claims = JSON.parse(
    Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"),
  ) as ILogCaller;
  return { sub: claims.sub, tenantId: claims.tenantId, act: claims.act };
}
