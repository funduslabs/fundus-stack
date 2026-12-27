import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteProxyRouteArgs } from "../interfaces/IDeleteProxyRouteArgs.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { deleteProxyRouteRow } from "../repositories/deleteProxyRouteRow.ts";
import { findProxyRoute } from "../repositories/findProxyRoute.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Removes a proxy route of the calling service and emits
 * `platform.proxy_route.deleted`; its address answers `404` from the next
 * call on. Only with the credential of a service (`403`); a missing route,
 * or one of another service, is `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The route and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteProxyRoute(
  context: IRequestContext,
  input: IDeleteProxyRouteArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const key = { service: service.value, proxyRouteId: input.proxyRouteId, isLocked: true };
      const current = await findProxyRoute(transaction, key);
      if (current === undefined) return err(notFoundError("The proxy route"));
      const currentEtag = computeEtag(toProxyRouteResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteProxyRouteRow(transaction, { proxyRouteId: current.id });
      await emitEvent(transaction, {
        type: "platform.proxy_route.deleted",
        actor: principalActorOf(context),
        data: { proxyRouteId: current.id, service: current.service, target: current.target },
      });
      return ok(undefined);
    },
  });
}
