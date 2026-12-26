import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IUpdateGatewayRouteArgs } from "../interfaces/IUpdateGatewayRouteArgs.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { updateGatewayRouteRow } from "../repositories/updateGatewayRouteRow.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { gatewayRouteChangesOf } from "./gatewayRouteChangesOf.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Changes the URL, the certificate authority of a gateway route of the
 * calling service, or switches it on or off (the target never changes); the
 * gateway sees it with the next call. Emits `platform.gateway_route.updated`
 * with what changed; nothing when nothing changed. Only with the credential
 * of a service (`403`); a missing route, or one of another service, is
 * `404`, a URL or certificate authority that cannot be used `422`, a stale
 * `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The route, the update document and `If-Match`.
 * @returns The route as stored, or why the change was refused.
 */
export async function updateGatewayRoute(
  context: IRequestContext,
  input: IUpdateGatewayRouteArgs,
): Promise<IResult<IGatewayRoute, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { data } = input.document;
  const document = checkDocumentId({ documentId: data.id, resourceId: input.gatewayRouteId });
  if (!document.isOk) return document;
  const service = callingServiceOf(context);
  if (!service.isOk) return service;
  const { certificateAuthority, url } = data.attributes ?? {};
  const target = assertCustomerServiceTarget({
    url,
    certificateAuthority: certificateAuthority ?? undefined,
  });
  if (!target.isOk) return target;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => changeGatewayRoute(context, transaction, { ...input, service: service.value }),
  });
}

/** The change in the transaction of the tenant. */
async function changeGatewayRoute(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateGatewayRouteArgs & { readonly service: string },
): Promise<IResult<IGatewayRoute, IRequestError>> {
  const { service, gatewayRouteId } = input;
  const current = await findGatewayRoute(transaction, { service, gatewayRouteId, isLocked: true });
  if (current === undefined) return err(notFoundError("The gateway route"));
  const currentEtag = computeEtag(toGatewayRouteResource(current));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const plan = gatewayRouteChangesOf(current, input.document.data);
  if (plan.changed.length === 0) return ok(current);
  const gatewayRoute = await updateGatewayRouteRow(transaction, {
    gatewayRouteId: current.id,
    changes: plan.changes,
  });
  if (!gatewayRoute.isOk) return gatewayRoute;
  await emitEvent(transaction, {
    type: "platform.gateway_route.updated",
    actor: principalActorOf(context),
    data: {
      gatewayRouteId: current.id,
      service: current.service,
      target: current.target,
      isEnabled: gatewayRoute.value.isEnabled,
      changed: plan.changed,
    },
  });
  return gatewayRoute;
}
