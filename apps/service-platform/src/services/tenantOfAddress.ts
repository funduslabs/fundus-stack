import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findTenantByHost } from "../repositories/findTenantByHost.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { isInternalHost } from "./isInternalHost.ts";
import { isOperatorHost } from "./isOperatorHost.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The tenant of a public operation or one of the authorisation server, the
 * only ones that take it from `Host` (note "Tenancy", Addressing): the
 * tenant whose stored address is the host, when it is active (with
 * `beingDeleted`, also when it is being deleted). The operator address and
 * the internal address have none (`undefined`). Any other host is `404`;
 * `service-gateway` answers it before, and decides which operations each
 * kind of address reaches.
 *
 * @param context - The request context with the URL of the request.
 * @param options - Whether a tenant that is being deleted is accepted.
 * @returns The tenant or `undefined`, or `not_found` for any other host.
 */
export async function tenantOfAddress(
  context: IRequestContext,
  options: { readonly isBeingDeleted: boolean },
): Promise<IResult<ITenant | undefined, IRequestError>> {
  const host = context.url.host.toLowerCase();
  if (isOperatorHost(usePlatformConfig(), host) || isInternalHost(usePlatformConfig(), host))
    return ok(undefined);
  const tenant = await findTenantByHost({ host });
  const isServed =
    tenant?.status === "active" || (options.isBeingDeleted && tenant?.status === "being_deleted");
  if (tenant === undefined || !isServed) {
    return err({ code: "not_found", detail: `No operation has the path ${context.url.pathname}.` });
  }
  return ok(tenant);
}
