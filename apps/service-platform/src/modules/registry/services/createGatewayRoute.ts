import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { ICreateGatewayRouteArgs } from "../interfaces/ICreateGatewayRouteArgs.ts";
import { insertGatewayRoute } from "../repositories/insertGatewayRoute.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { gatewayRouteTargetTakenError } from "./gatewayRouteTargetTakenError.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Registers a gateway route of the calling service in the organization,
 * always below the slug of its own credential (`callingServiceOf`, else
 * `403`), off unless `isEnabled` says otherwise, and emits
 * `platform.gateway_route.created`. A URL or certificate authority that
 * cannot be used is `422` (checked as for a customer service), a target the
 * service already has a route to `409` `conflict`.
 *
 * @param context - The request context.
 * @param input - The attributes of the new route.
 * @returns The route as stored, or why it was refused.
 */
export async function createGatewayRoute(
  context: IRequestContext,
  input: ICreateGatewayRouteArgs,
): Promise<IResult<IGatewayRoute, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const target = assertCustomerServiceTarget(input);
  if (!target.isOk) return target;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const created = await insertGatewayRoute(transaction, {
        id: createUuidV7(),
        service: service.value,
        target: input.target,
        url: input.url,
        certificateAuthority: input.certificateAuthority ?? null,
        isEnabled: input.isEnabled ?? false,
      });
      if (created === undefined) return err(gatewayRouteTargetTakenError());
      const { id: gatewayRouteId, isEnabled } = created;
      await emitEvent(transaction, {
        type: "platform.gateway_route.created",
        actor: principalActorOf(context),
        data: { gatewayRouteId, service: created.service, target: created.target, isEnabled },
      });
      return ok(created);
    },
  });
}
