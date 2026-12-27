import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IUpdateProxyRouteArgs } from "../interfaces/IUpdateProxyRouteArgs.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { findProxyRoute } from "../repositories/findProxyRoute.ts";
import { updateProxyRouteRow } from "../repositories/updateProxyRouteRow.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { proxyRouteChangesOf } from "./proxyRouteChangesOf.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Changes the URL, the certificate authority of a proxy route of the
 * calling service, or switches it on or off (the target never changes); the
 * proxy sees it with the next call. Emits `platform.proxy_route.updated`
 * with what changed; nothing when nothing changed. Only with the credential
 * of a service (`403`); a missing route, or one of another service, is
 * `404`, a URL or certificate authority that cannot be used `422`, a stale
 * `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The route, the update document and `If-Match`.
 * @returns The route as stored, or why the change was refused.
 */
export async function updateProxyRoute(
  context: IRequestContext,
  input: IUpdateProxyRouteArgs,
): Promise<IResult<IProxyRoute, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { data } = input.document;
  const document = checkDocumentId({ documentId: data.id, resourceId: input.proxyRouteId });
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
    work: (transaction) => changeProxyRoute(context, transaction, { ...input, service: service.value }),
  });
}

/** The change in the transaction of the tenant. */
async function changeProxyRoute(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateProxyRouteArgs & { readonly service: string },
): Promise<IResult<IProxyRoute, IRequestError>> {
  const { service, proxyRouteId } = input;
  const current = await findProxyRoute(transaction, { service, proxyRouteId, isLocked: true });
  if (current === undefined) return err(notFoundError("The proxy route"));
  const currentEtag = computeEtag(toProxyRouteResource(current));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const plan = proxyRouteChangesOf(current, input.document.data);
  if (plan.changed.length === 0) return ok(current);
  const proxyRoute = await updateProxyRouteRow(transaction, {
    proxyRouteId: current.id,
    changes: plan.changes,
  });
  if (!proxyRoute.isOk) return proxyRoute;
  await emitEvent(transaction, {
    type: "platform.proxy_route.updated",
    actor: principalActorOf(context),
    data: {
      proxyRouteId: current.id,
      service: current.service,
      target: current.target,
      isEnabled: proxyRoute.value.isEnabled,
      changed: plan.changed,
    },
  });
  return proxyRoute;
}
