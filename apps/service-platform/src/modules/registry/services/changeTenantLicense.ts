import { assertDocumentId } from "../../../http/jsonApi/assertDocumentId.ts";
import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import type { ChangeTenantLicenseInput } from "../interfaces/ChangeTenantLicenseInput.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseUpdate } from "../interfaces/LicenseUpdate.ts";
import { licenseEventData } from "../mappers/licenseEventData.ts";
import { toLicensedRelationship } from "../mappers/toLicensedRelationship.ts";
import { toTenantLicenseResource } from "../mappers/toTenantLicenseResource.ts";
import { lockLicense } from "../repositories/lockLicense.ts";
import { updateLicenseRow } from "../repositories/updateLicenseRow.ts";
import { licenseRefusalError } from "./licenseRefusalError.ts";
import { licenseSeatsOf } from "./licenseSeatsOf.ts";
import { operatorLicenseTransitionOf } from "./operatorLicenseTransitionOf.ts";

/**
 * Changes a tenant's license as an operator (`operatorLicenseTransitionOf`):
 * suspends it or lifts the suspension, changes plan, dates or limits,
 * emits the events of the change and gives or takes the product's
 * permissions in SpiceDB. Needs the current `ETag` of the operator's view
 * in `If-Match` (`412`); another `data.id` is `422`. Refusals are thrown
 * after the transaction.
 */
export async function changeTenantLicense(
  context: RequestContext,
  input: ChangeTenantLicenseInput,
): Promise<License> {
  const { tenantId } = input;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.licenseId });
  const update = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<LicenseUpdate> => {
      const license = await lockLicense(transaction, input);
      const product = license === undefined ? undefined : findRegisteredProduct(context, license.product);
      if (license === undefined || product === undefined) return { kind: "not_found" };
      const seats = await licenseSeatsOf(context, license);
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toTenantLicenseResource(context, { license, seats })),
      });
      const transition = operatorLicenseTransitionOf({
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
