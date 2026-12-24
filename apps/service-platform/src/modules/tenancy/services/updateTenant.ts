import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IUpdateTenantArgs } from "../interfaces/IUpdateTenantArgs.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { toTenantResource } from "./toTenantResource.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { assertDemoChange } from "./assertDemoChange.ts";
import { assertOperatorAttributes } from "./assertOperatorAttributes.ts";
import { assertStatusChange } from "./assertStatusChange.ts";
import { deletionChangesOf } from "./deletionChangesOf.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";
import { startTenantPurge } from "./startTenantPurge.ts";
import { tenantChangesOf } from "./tenantChangesOf.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/**
 * Renames, suspends or reactivates a tenant (operators), marks it for deletion,
 * cancels that or starts the final deletion, or moves the end date of a demo, and emits
 * `platform.tenant.updated` with the changed attributes and the tenant's current
 * `name`, `host`, `status` and demo mark when something changed; the
 * start of the final deletion also emits `platform.tenant.purge_due`. A
 * tenant that is marked for deletion is suspended. A
 * suspended tenant's origin answers `404` until it is active again; its
 * sessions, tokens and OAuth authorisations end (the outbox consumers of the
 * event) and its webhook deliveries wait. An unknown tenant is `404`, a tenant
 * that is still `setting_up` and gets a new `status` `409`, a status it cannot
 * reach now `409` (`assertStatusChange`), another demo mark or an end date for a
 * tenant that is no demo `409` (`assertDemoChange`), a stale `If-Match`
 * `412`, another `data.id` or an attribute of the tenant's admins `422`.
 *
 * @param context - The request context.
 * @param input - The tenant, the update document and `If-Match`.
 * @returns The tenant as operators see it now, or why the change is refused.
 */
export async function updateTenant(
  context: IRequestContext,
  input: IUpdateTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const sameId = checkDocumentId({ documentId: input.document.data.id, resourceId: input.tenantId });
  if (!sameId.isOk) return sameId;
  const allowed = assertOperatorAttributes(input.document.data.attributes);
  if (!allowed.isOk) return allowed;
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => changeTenant(context, transaction, input),
  });
}

/** In the transaction of the tenant: checks and applies the change, and emits its events. */
async function changeTenant(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const current = await lockTenant(transaction);
  if (current === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  const view = current.status === "being_deleted" ? await viewOfDeleted({ transaction, current }) : current;
  const matches = checkIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTenantResource(view)) });
  if (!matches.isOk) return matches;
  const { attributes } = input.document.data;
  const demo = assertDemoChange(current, attributes);
  if (!demo.isOk) return demo;
  const changes = tenantChangesOf(current, attributes);
  const changed = Object.keys(changes);
  if (changed.length === 0) return ok(view);
  const possible = assertStatusChange(current, changes);
  if (!possible.isOk) return possible;
  const updated = await updateTenantRow(transaction, {
    tenantId: current.id,
    changes: { ...changes, ...deletionChangesOf(current, changes) },
  });
  if (!updated.isOk) return updated;
  const actor = principalActorOf(context);
  const { id: tenantId, name, host, status } = updated.value;
  await emitEvent(transaction, {
    type: "platform.tenant.updated",
    actor,
    data: { tenantId, changed, name, host, status, ...demoAttributesOf(updated.value) },
  });
  if (changes.status !== "being_deleted") return updated;
  await startTenantPurge(transaction, { actor });
  return ok(await viewOfDeleted({ transaction, current: updated.value }));
}

/** A tenant that is being deleted with the services that have not confirmed yet, as its resource shows it. */
async function viewOfDeleted(input: {
  readonly transaction: ITenantTransaction;
  readonly current: ITenant;
}): Promise<ITenant> {
  return { ...input.current, unconfirmedServices: await unconfirmedServicesOf(input.transaction) };
}
