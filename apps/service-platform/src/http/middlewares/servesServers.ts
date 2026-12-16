import type { Middleware } from "nitro/h3";
import { isInternalHost } from "../../shared/isInternalHost.ts";
import { readPlatformRequestState } from "../readPlatformRequestState.ts";
import { readRequestContext } from "../readRequestContext.ts";
import type { SecurityScheme } from "./interfaces/SecurityScheme.ts";
import type { ServerVariable } from "./interfaces/ServerVariable.ts";
import { notServedHere, resolveHostTenant } from "./resolveHostTenant.ts";

/**
 * Route middleware: the operation is served on `servers` (the hosts of its
 * `servers` in the API document). Resolves the tenant from the `Host`
 * header and adds it to the request context; a host that does not serve
 * the operation, or an unknown or suspended tenant, is `404` `not_found`
 * (see `resolveHostTenant`). With `beingDeleted`, the host of a tenant
 * being deleted serves the operation too.
 *
 * The internal address (`internalAddress`) never takes the tenant from
 * `Host`: an operation of tenant hosts that accepts a platform JWT is served
 * there with the tenant of the verified JWT (`requireAuthentication`), and a
 * public operation of the operator address, such as the token endpoint,
 * without a tenant. Everything else is `404` there.
 */
export function servesServers(
  servers: readonly ServerVariable[],
  options: {
    readonly beingDeleted?: boolean;
    readonly security?: readonly (readonly SecurityScheme[])[];
  } = {},
): Middleware {
  const security = options.security ?? [];
  const acceptsJwt = security.some((alternative) => alternative.includes("productJwt"));
  return async (event, next) => {
    const context = readRequestContext(event);
    if (isInternalHost(context.config, context.url.host)) {
      if (servers.includes("tenantHost") && acceptsJwt) {
        readPlatformRequestState(event).tenantFromJwt = { beingDeleted: options.beingDeleted === true };
        return next();
      }
      if (servers.includes("operatorHost") && security.length === 0) return next();
      throw notServedHere(context);
    }
    const tenant = await resolveHostTenant(context, {
      servers,
      ...(options.beingDeleted === undefined ? {} : { beingDeleted: options.beingDeleted }),
    });
    if (tenant !== undefined) readPlatformRequestState(event).tenant = tenant;
    return next();
  };
}
