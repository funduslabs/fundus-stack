import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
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
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Registers a gateway route of the calling service in the organization,
 * always below the slug of its own credential (`routingServiceOf`, else
 * `403`), off unless `isEnabled` says otherwise, and emits
 * `platform.gateway_route.created`. A URL or certificate authority that
 * cannot be used is `422` (checked as for a customer service), a target the
 * service already has a route to `409` `conflict`.
 */
export async function createGatewayRoute(
  context: RequestContext,
  input: CreateGatewayRouteInput,
): Promise<GatewayRoute> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const service = routingServiceOf(context);
  assertCustomerServiceTarget(context, input);
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const created = await insertGatewayRoute(transaction, {
        id: createUuidV7(),
        service,
        target: input.target,
        url: input.url,
        certificateAuthority: input.certificateAuthority ?? null,
        isEnabled: input.isEnabled ?? false,
      });
      if (created === undefined) throw gatewayRouteTargetTakenError();
      await emitEvent(transaction, {
        type: "platform.gateway_route.created",
        actor: principalActorOf(context),
        data: {
          gatewayRouteId: created.id,
          service: created.service,
          target: created.target,
          isEnabled: created.isEnabled,
        },
      });
      return created;
    },
  });
}
