import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteChange } from "../interfaces/GatewayRouteChange.ts";
import type { UpdateGatewayRouteInput } from "../interfaces/UpdateGatewayRouteInput.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { updateGatewayRouteRow } from "../repositories/updateGatewayRouteRow.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { gatewayRouteChangesOf } from "./gatewayRouteChangesOf.ts";
import { routingServiceOf } from "./routingServiceOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes the URL, the certificate authority of a gateway route of the
 * calling service, or switches it on or off (the target never changes); the
 * gateway sees it with the next call. Emits `platform.gateway_route.updated`
 * with what changed; nothing when nothing changed. Only with the credential
 * of a service (`403`); a missing route, or one of another service, is
 * `404`, a URL or certificate authority that cannot be used `422`, a stale
 * `If-Match` `412`.
 */
export async function updateGatewayRoute(
  context: RequestContext,
  input: UpdateGatewayRouteInput,
): Promise<GatewayRoute> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const { data } = input.document;
  assertDocumentId({ documentId: data.id, resourceId: input.gatewayRouteId });
  const service = routingServiceOf(context);
  const { certificateAuthority, url } = data.attributes ?? {};
  assertCustomerServiceTarget(context, { url, certificateAuthority: certificateAuthority ?? undefined });
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<GatewayRouteChange> => {
      const current = await findGatewayRoute(transaction, {
        service,
        gatewayRouteId: input.gatewayRouteId,
        isLocked: true,
      });
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toGatewayRouteResource(current)) });
      const plan = gatewayRouteChangesOf(current, data);
      if (plan.changed.length === 0) return { kind: "done", gatewayRoute: current };
      const gatewayRoute = await updateGatewayRouteRow(transaction, {
        gatewayRouteId: current.id,
        changes: plan.changes,
      });
      await emitEvent(transaction, {
        type: "platform.gateway_route.updated",
        actor: principalActorOf(context),
        data: {
          gatewayRouteId: current.id,
          service: current.service,
          target: current.target,
          isEnabled: gatewayRoute.isEnabled,
          changed: plan.changed,
        },
      });
      return { kind: "done", gatewayRoute };
    },
  });
  if (change.kind === "not_found") throw toHttpError(notFoundError("The gateway route"));
  return change.gatewayRoute;
}
