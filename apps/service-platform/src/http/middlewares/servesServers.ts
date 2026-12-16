import type { Middleware } from "nitro/h3";
import { readPlatformRequestState } from "../readPlatformRequestState.ts";
import { readRequestContext } from "../readRequestContext.ts";
import type { ServerVariable } from "./interfaces/ServerVariable.ts";
import { resolveHostTenant } from "./resolveHostTenant.ts";

/**
 * Route middleware: the operation is served on `servers` (the hosts of its
 * `servers` in the API document). Resolves the tenant from the `Host`
 * header and adds it to the request context; a host that does not serve
 * the operation, or an unknown or suspended tenant, is `404` `not_found`
 * (see `resolveHostTenant`). With `beingDeleted`, the host of a tenant
 * being deleted serves the operation too.
 */
export function servesServers(
  servers: readonly ServerVariable[],
  options: { readonly beingDeleted?: boolean } = {},
): Middleware {
  return async (event, next) => {
    const tenant = await resolveHostTenant(readRequestContext(event), { ...options, servers });
    if (tenant !== undefined) readPlatformRequestState(event).tenant = tenant;
    return next();
  };
}
