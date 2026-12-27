import { FundusError } from "@fundusstack/platform-sdk/core";
import { isOriginOfHost, type IRequestFields } from "@fundusstack/server-sdk/http";
import { hasSessionCookie } from "./sessionCookies.ts";

/** Methods that change nothing and need no `Origin`. */
const SAFE_METHODS: readonly string[] = ["GET", "HEAD", "OPTIONS"] as const;

/**
 * The cross-site request forgery check of policy 09 § 9.4 (2): a request
 * with another method than `GET`, `HEAD` and `OPTIONS` that carries a
 * session cookie, valid or not, is `403` `forbidden` unless its `Origin` is
 * the origin of the requested host. It comes before the gateway replaces the
 * cookie, after which the service behind it could not tell.
 *
 * @param fields - The request with its method, cookies, `Origin` and requested host.
 */
export function assertSameOrigin(fields: IRequestFields): void {
  const { headers, method } = fields.request;
  if (SAFE_METHODS.includes(method) || !hasSessionCookie(headers.get("cookie"))) return;
  if (isOriginOfHost(headers.get("origin"), fields.url.host)) return;
  throw new FundusError("forbidden", "The Origin header must be the origin of the requested host.", {
    status: 403,
  });
}
