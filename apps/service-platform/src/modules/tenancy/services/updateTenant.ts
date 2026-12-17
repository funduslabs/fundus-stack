import { computeEtag } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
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
 */
export async function updateTenant(context: RequestContext, input: ChangeTenantInput): Promise<Tenant> {
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.tenantId });
  assertOperatorAttributes(input.document.data.attributes);
  const tenant = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction): Promise<Tenant | "setting_up" | undefined> => {
      const current = await lockTenant(transaction);
      if (current === undefined) return undefined;
      const view =
        current.status === "being_deleted" ? await viewOfDeleted(context, { transaction, current }) : current;
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTenantResource(view)) });
      const changes = tenantChangesOf(current, input.document.data.attributes);
      const changed = Object.keys(changes);
      if (changed.length === 0) return view;
      if (current.status === "setting_up" && changes.status !== undefined) return "setting_up";
      assertStatusChange(current, changes);
      const updated = await updateTenantRow(transaction, {
        tenantId: current.id,
        changes: { ...changes, ...deletionChangesOf(current, changes) },
      });
      const actor = principalActorOf(context);
      await emitEvent(transaction, {
        type: "platform.tenant.updated",
        actor,
        data: { tenantId: updated.id, changed, status: updated.status },
      });
      if (changes.status !== "being_deleted") return updated;
      await startTenantPurge(context, transaction, { actor });
      return viewOfDeleted(context, { transaction, current: updated });
    },
  });
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  if (tenant === "setting_up") {
    throw new FundusError(
      "conflict",
      "The tenant is still being set up; suspend or reactivate it afterwards.",
      {
        status: 409,
        details: { source: { pointer: "/data/attributes/status" } },
      },
    );
  }
  return tenant;
}

/** A tenant that is being deleted with the services that have not confirmed yet, as its resource shows it. */
async function viewOfDeleted(
  context: RequestContext,
  input: { readonly transaction: TenantTransaction; readonly current: Tenant },
): Promise<Tenant> {
  return { ...input.current, unconfirmedServices: await unconfirmedServicesOf(context, input.transaction) };
}
