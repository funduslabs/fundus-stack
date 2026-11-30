import { assertDocumentId } from "../../../http/jsonApi/assertDocumentId.ts";
import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseUpdate } from "../interfaces/LicenseUpdate.ts";
import type { UpdateLicenseInput } from "../interfaces/UpdateLicenseInput.ts";
import { licenseEventData } from "../mappers/licenseEventData.ts";
import { toLicensedRelationship } from "../mappers/toLicensedRelationship.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { lockLicense } from "../repositories/lockLicense.ts";
import { updateLicenseRow } from "../repositories/updateLicenseRow.ts";
import { licenseRefusalError } from "./licenseRefusalError.ts";
import { licenseSeatsOf } from "./licenseSeatsOf.ts";
import { licenseTransitionOf } from "./licenseTransitionOf.ts";

/**
 * Changes the plan of a license, converts a trial, cancels or renews it
 * (`licenseTransitionOf`), emits the events of the change and gives or
 * takes the product's permissions in SpiceDB when access starts or ends.
 * Needs `platform.manage_licenses` (else `404`) and the current `ETag` in
 * `If-Match` (`412`). Refusals are thrown after the transaction.
 */
export async function updateLicense(context: RequestContext, input: UpdateLicenseInput): Promise<License> {
  const tenantId = requestTenantOf(context).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.licenseId });
  const permitted = await hasTenantPermission(context, { permission: "platform.manage_licenses" });
  const update = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<LicenseUpdate> => {
      const license = await lockLicense(transaction, input);
      const product = license === undefined ? undefined : findRegisteredProduct(context, license.product);
      if (license === undefined || product === undefined || !permitted) return { kind: "not_found" };
      const seats = await licenseSeatsOf(context, license);
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toLicenseResource(context, { license, seats })),
      });
      const transition = licenseTransitionOf({
        license,
        attributes: input.document.data.attributes,
        product: product.config,
        now: new Date(),
        dataRetentionDays: context.config.licensing.dataRetentionDays,
      });
      if (transition.kind === "refused") return transition;
      if (Object.keys(transition.changes).length === 0) return { kind: "done", license };
      const updated = await updateLicenseRow(transaction, {
        licenseId: license.id,
        changes: transition.changes,
      });
      for (const event of transition.events) {
        await emitEvent(transaction, {
          type: event.type,
          actor: principalActorOf(context),
          data: { ...licenseEventData(updated), ...event.data },
        });
      }
      if (transition.access !== undefined) {
        await enqueueRelationshipWrite(transaction, {
          updates: [
            {
              operation: transition.access === "grant" ? "touch" : "delete",
              relationship: toLicensedRelationship({ tenantId, product: license.product }),
            },
          ],
        });
      }
      return { kind: "done", license: updated };
    },
  });
  if (update.kind !== "done") throw licenseRefusalError(update);
  await applyQueuedRelationships(context, { tenantId });
  return update.license;
}
