import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ChangeTenantInput } from "../interfaces/ChangeTenantInput.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { toTenantResource } from "./toTenantResource.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { assertOperatorAttributes } from "./assertOperatorAttributes.ts";
import { assertStatusChange } from "./assertStatusChange.ts";
import { deletionChangesOf } from "./deletionChangesOf.ts";
import { startTenantPurge } from "./startTenantPurge.ts";
import { tenantChangesOf } from "./tenantChangesOf.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/**
 * Renames, suspends or reactivates a tenant (operators), marks it for deletion,
 * cancels that or starts the final deletion, and emits
 * `platform.tenant.updated` with the changed attributes when something changed; the
 * start of the final deletion also emits `platform.tenant.purge_due`. A
 * tenant that is marked for deletion is suspended. A
 * suspended tenant's origin answers `404` until it is active again; its
 * sessions, tokens and OAuth authorisations end (the outbox consumers of the
 * event) and its webhook deliveries wait. An unknown tenant is `404`, a tenant
 * that is still `setting_up` and gets a new `status` `409`, a status it cannot
 * reach now `409` (`assertStatusChange`), a stale `If-Match`
 * `412`, another `data.id` or an attribute of the tenant's admins `422`.
 *
 * @param context - The request context.
 * @param input - The tenant, the update document and `If-Match`.
 * @returns The tenant as operators see it now, or why the change is refused.
 */
export async function updateTenant(
  context: RequestContext,
  input: ChangeTenantInput,
): Promise<IResult<Tenant, RequestError>> {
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
  context: RequestContext,
  transaction: TenantTransaction,
  input: ChangeTenantInput,
): Promise<IResult<Tenant, RequestError>> {
  const current = await lockTenant(transaction);
  if (current === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  const view =
    current.status === "being_deleted" ? await viewOfDeleted(context, { transaction, current }) : current;
  const matches = checkIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTenantResource(view)) });
  if (!matches.isOk) return matches;
  const changes = tenantChangesOf(current, input.document.data.attributes);
  const changed = Object.keys(changes);
  if (changed.length === 0) return ok(view);
  if (current.status === "setting_up" && changes.status !== undefined) {
    return err({
      code: "conflict",
      detail: "The tenant is still being set up; suspend or reactivate it afterwards.",
      source: { pointer: "/data/attributes/status" },
    });
  }
  const possible = assertStatusChange(current, changes);
  if (!possible.isOk) return possible;
  const updated = await updateTenantRow(transaction, {
    tenantId: current.id,
    changes: { ...changes, ...deletionChangesOf(current, changes) },
  });
  if (!updated.isOk) return updated;
  const actor = principalActorOf(context);
  await emitEvent(transaction, {
    type: "platform.tenant.updated",
    actor,
    data: { tenantId: updated.value.id, changed, status: updated.value.status },
  });
  if (changes.status !== "being_deleted") return updated;
  await startTenantPurge(context, transaction, { actor });
  return ok(await viewOfDeleted(context, { transaction, current: updated.value }));
}

/** A tenant that is being deleted with the services that have not confirmed yet, as its resource shows it. */
async function viewOfDeleted(
  context: RequestContext,
  input: { readonly transaction: TenantTransaction; readonly current: Tenant },
): Promise<Tenant> {
  return { ...input.current, unconfirmedServices: await unconfirmedServicesOf(context, input.transaction) };
}
