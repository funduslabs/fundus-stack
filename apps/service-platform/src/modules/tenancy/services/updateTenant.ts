import { FundusError } from "@fundusstack/core";
import { assertDocumentId } from "../../../http/jsonApi/assertDocumentId.ts";
import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { ChangeTenantInput } from "../interfaces/ChangeTenantInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { assertOperatorAttributes } from "./assertOperatorAttributes.ts";
import { tenantChangesOf } from "./tenantChangesOf.ts";

/**
 * Renames, suspends or reactivates a tenant (operators) and emits
 * `tenant.updated` with the changed attributes when something changed. A
 * suspended tenant's origin answers `404` until it is active again. An
 * unknown tenant is `404`, a stale `If-Match` `412`, another `data.id` or
 * an attribute of the tenant's admins `422`.
 */
export async function updateTenant(context: RequestContext, input: ChangeTenantInput): Promise<Tenant> {
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.tenantId });
  assertOperatorAttributes(input.document.data.attributes);
  const tenant = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction): Promise<Tenant | undefined> => {
      const current = await lockTenant(transaction);
      if (current === undefined) return undefined;
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTenantResource(context, current)) });
      const changes = tenantChangesOf(current, input.document.data.attributes);
      const changed = Object.keys(changes);
      if (changed.length === 0) return current;
      const updated = await updateTenantRow(transaction, { tenantId: current.id, changes });
      await emitEvent(transaction, {
        type: "tenant.updated",
        actor: principalActorOf(context),
        data: { tenantId: updated.id, changed, status: updated.status },
      });
      return updated;
    },
  });
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  return tenant;
}
