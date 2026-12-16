import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeletionConfirmationResult } from "../interfaces/DeletionConfirmationResult.ts";
import { confirmDeletionRow } from "../repositories/confirmDeletionRow.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Records that the calling service has deleted the data of its tenant: only
 * with the credential of a service (`403` `forbidden`), which says which
 * service and which tenant, and only while the tenant is being deleted (`409`
 * `conflict`), so nothing can be confirmed ahead of the final deletion.
 */
export async function confirmTenantDeletion(context: RequestContext): Promise<DeletionConfirmationResult> {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(context, principal.id)
      : undefined;
  if (service === undefined)
    throw new FundusError("forbidden", "Only the credential of a service confirms a deletion.", {
      status: 403,
    });
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction): Promise<DeletionConfirmationResult> => {
      const tenant = await lockTenant(transaction);
      if (tenant === undefined)
        throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
      if (tenant.status !== "being_deleted") {
        throw new FundusError("conflict", "The tenant is not being deleted.", { status: 409 });
      }
      const recorded = await confirmDeletionRow(transaction, service.slug);
      if (recorded !== undefined) return { kind: "recorded", confirmation: recorded };
      const rows = await listDeletionConfirmations(transaction);
      const earlier = rows.find((row) => row.service === service.slug);
      if (earlier === undefined) throw new Error(`The confirmation of ${service.slug} is missing.`);
      return { kind: "repeated", confirmation: earlier };
    },
  });
}
