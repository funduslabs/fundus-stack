import { FundusError } from "@fundusstack/core";
import { isNormalizedPath } from "@fundusstack/manifest";
import type { Middleware } from "nitro/h3";
import { serveModuleAsset } from "../../modules/registry/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { rawPathOf } from "../rawPathOf.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { hostTenantOf } from "./hostTenantOf.ts";

/** The prefix of module assets. */
const MODULES_PREFIX = "/_modules/";

/** `/_modules/<slug>/<version>/<path>`. */
const MODULE_ASSET_PATH = /^\/_modules\/([a-z][a-z0-9-]*)\/(\d+\.\d+\.\d+)\/(.+)$/u;

/** Module assets go only to a browser session (ADR G-0016 §3.3). */
const SESSION_SCHEME: ReadonlySet<string> = new Set(["sessionCookie"]);

/**
 * Module assets (ADR G-0016 §3.3): answers every request below
 * `/_modules/` and passes all others on. It refuses a path that is not in
 * normalized form (`400`), other methods than `GET` and `HEAD` (`405`), a
 * host without an active tenant (`404`) and a request without the user's
 * session cookie (`401`), then serves the file with `serveModuleAsset`. A
 * Nitro middleware like the proxy, so it is not an operation of the API.
 */
export const moduleAssetsMiddleware: Middleware = async (event, next) => {
  const rawPath = rawPathOf(event);
  if (!event.url.pathname.startsWith(MODULES_PREFIX) && !rawPath.startsWith(MODULES_PREFIX)) return next();
  if (!isNormalizedPath(rawPath)) {
    throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
  }
  const method = event.req.method;
  if (method !== "GET" && method !== "HEAD") {
    throw new FundusError("method_not_allowed", `${method} is not allowed here.`, {
      status: 405,
      details: { headers: { allow: "GET, HEAD" } },
    });
  }
  const match = MODULE_ASSET_PATH.exec(event.url.pathname);
  if (match === null) throw new FundusError("not_found", "No such module file.", { status: 404 });
  const context = readRequestContext(event);
  const tenanted: RequestContext = { ...context, tenant: await hostTenantOf(context) };
  const principal = await authenticateCredential(tenanted, SESSION_SCHEME);
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid session is required.", { status: 401 });
  }
  return serveModuleAsset(
    { ...tenanted, principal },
    { product: match[1] ?? "", version: match[2] ?? "", path: match[3] ?? "", method },
  );
};
