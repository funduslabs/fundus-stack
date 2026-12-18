import { computeEtag } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { OrganizationUpdate } from "../interfaces/OrganizationUpdate.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { UpdateOrganizationInput } from "../interfaces/UpdateOrganizationInput.ts";
import { toOrganizationResource } from "./toOrganizationResource.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { organizationChangesOf } from "./organizationChangesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes the name, locale or settings of the request's organization and
 * emits `platform.organization.updated` when something changed. Needs
 * `platform.manage_organization` (else `404`) and the current `ETag` in
 * `If-Match` (else `412`); `data.id` must be the organization's (`422`).
 */
export async function updateOrganization(
  context: RequestContext,
  input: UpdateOrganizationInput,
): Promise<Tenant> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: tenantId });
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_organization" }));
  const update = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<OrganizationUpdate> => {
      const current = await lockTenant(transaction);
      if (current === undefined) throw new Error(`Tenant ${tenantId} vanished during the update.`);
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toOrganizationResource(current)),
      });
      const changes = organizationChangesOf(current, input.document.data.attributes);
      const changed = Object.keys(changes);
      if (changed.length === 0) return { tenant: current, changed };
      const tenant = await updateTenantRow(transaction, { tenantId, changes });
      await emitEvent(transaction, {
        type: "platform.organization.updated",
        actor: principalActorOf(context),
        data: { organizationId: tenantId, changed },
      });
      return { tenant, changed };
    },
  });
  return update.tenant;
}
