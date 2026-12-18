import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { CreateGatewayRouteInput } from "../interfaces/CreateGatewayRouteInput.ts";
import { insertGatewayRoute } from "../repositories/insertGatewayRoute.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { gatewayRouteTargetTakenError } from "./gatewayRouteTargetTakenError.ts";
import { routingServiceOf } from "./routingServiceOf.ts";

/**
 * Registers a gateway route of the calling service in the organization,
 * always below the slug of its own credential (`routingServiceOf`, else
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
  context: RequestContext,
  input: CreateGatewayRouteInput,
): Promise<IResult<GatewayRoute, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = routingServiceOf(context);
  if (!service.isOk) return service;
  const target = assertCustomerServiceTarget(context, input);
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
