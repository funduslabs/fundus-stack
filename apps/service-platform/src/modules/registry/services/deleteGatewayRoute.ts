import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteGatewayRouteInput } from "../interfaces/DeleteGatewayRouteInput.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { deleteGatewayRouteRow } from "../repositories/deleteGatewayRouteRow.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { routingServiceOf } from "./routingServiceOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Removes a gateway route of the calling service and emits
 * `platform.gateway_route.deleted`; its address answers `404` from the next
 * call on. Only with the credential of a service (`403`); a missing route,
 * or one of another service, is `404`, a stale `If-Match` `412`.
 */
export async function deleteGatewayRoute(
  context: RequestContext,
  input: DeleteGatewayRouteInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const service = routingServiceOf(context);
  const deleted = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await findGatewayRoute(transaction, {
        service,
        gatewayRouteId: input.gatewayRouteId,
        isLocked: true,
      });
      if (current === undefined) return false;
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toGatewayRouteResource(current)) });
      await deleteGatewayRouteRow(transaction, { gatewayRouteId: current.id });
      await emitEvent(transaction, {
        type: "platform.gateway_route.deleted",
        actor: principalActorOf(context),
        data: { gatewayRouteId: current.id, service: current.service, target: current.target },
      });
      return true;
    },
  });
  if (!deleted) throw toHttpError(notFoundError("The gateway route"));
}
