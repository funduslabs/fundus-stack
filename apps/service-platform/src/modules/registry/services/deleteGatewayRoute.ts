import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteGatewayRouteArgs } from "../interfaces/IDeleteGatewayRouteArgs.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { deleteGatewayRouteRow } from "../repositories/deleteGatewayRouteRow.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Removes a gateway route of the calling service and emits
 * `platform.gateway_route.deleted`; its address answers `404` from the next
 * call on. Only with the credential of a service (`403`); a missing route,
 * or one of another service, is `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The route and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteGatewayRoute(
  context: IRequestContext,
  input: IDeleteGatewayRouteArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const key = { service: service.value, gatewayRouteId: input.gatewayRouteId, isLocked: true };
      const current = await findGatewayRoute(transaction, key);
      if (current === undefined) return err(notFoundError("The gateway route"));
      const currentEtag = computeEtag(toGatewayRouteResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteGatewayRouteRow(transaction, { gatewayRouteId: current.id });
      await emitEvent(transaction, {
        type: "platform.gateway_route.deleted",
        actor: principalActorOf(context),
        data: { gatewayRouteId: current.id, service: current.service, target: current.target },
      });
      return ok(undefined);
    },
  });
}
