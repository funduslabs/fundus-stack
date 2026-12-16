import { FundusError } from "@fundusstack/core";
import { isOriginOfHost, readCookie, sessionCookieNames } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";

/** Methods that change nothing and need no `Origin`. */
const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * The cross-site request forgery check of policy 09 § 9.4 (2): every request
 * with another method than `GET`, `HEAD` and `OPTIONS` that carries a
 * session cookie, valid or not, is `403` `forbidden` unless its `Origin` is
 * the origin of the requested host. A request without a session cookie goes
 * on. It covers platform operations, product calls and the operator address.
 * `service-gateway` checks the same first, because it replaces the cookie of
 * most requests before they reach the platform.
 */
export const originMiddleware: Middleware = async (event, next) => {
  const request = event.req;
  if (SAFE_METHODS.has(request.method)) return next();
  const hasSession = Object.values(sessionCookieNames).some(
    (name) => readCookie(request, name) !== undefined,
  );
  if (!hasSession || isOriginOfHost(request.headers.get("origin"), event.url.host)) return next();
  throw new FundusError("forbidden", "The Origin header must be the origin of the requested host.", {
    status: 403,
  });
};
