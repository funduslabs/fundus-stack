import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import { findProxyRoute } from "../repositories/findProxyRoute.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Reads one proxy route of the calling service (`callingServiceOf`, else
 * `403`); a missing one, one of another service or of another organization,
 * is `404`.
 *
 * @param context - The request context.
 * @param input - The id of the route.
 * @returns The route, or why it is not answered.
 */
export async function readProxyRoute(
  context: IRequestContext,
  input: { readonly proxyRouteId: string },
): Promise<IResult<IProxyRoute, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const proxyRoute = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findProxyRoute(transaction, { service: service.value, ...input }),
  });
  return proxyRoute === undefined ? err(notFoundError("The proxy route")) : ok(proxyRoute);
}
