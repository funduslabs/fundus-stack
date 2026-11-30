import type { DatabaseContext } from "../../../shared/database/index.ts";
import { emitEvent, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { ApplyLicenseSweepInput } from "../interfaces/ApplyLicenseSweepInput.ts";
import { licenseEventData } from "../mappers/licenseEventData.ts";
import { toLicensedRelationship } from "../mappers/toLicensedRelationship.ts";
import { markDataPurgeDue } from "../repositories/markDataPurgeDue.ts";
import { updateLicenseRow } from "../repositories/updateLicenseRow.ts";

/** The actor of the sweeper's events. */
const SWEEPER_ACTOR = { type: "system", id: "license-sweeper" } as const;

/**
 * Stores a decided sweep and emits its event: an expiry writes the new
 * values and queues the removal of `tenant#licensed_<namespace>`; a due
 * data purge is only recorded.
 */
export async function applyLicenseSweep(
  _context: DatabaseContext,
  input: ApplyLicenseSweepInput,
): Promise<void> {
  const { transaction, license, sweep } = input;
  const tenantId = transaction.tenantId;
  if (sweep.kind === "purge_due") await markDataPurgeDue(transaction, { licenseId: license.id });
  const current =
    sweep.kind === "expire"
      ? await updateLicenseRow(transaction, { licenseId: license.id, changes: sweep.changes })
      : license;
  if (sweep.kind === "expire") {
    await enqueueRelationshipWrite(transaction, {
      updates: [
        { operation: "delete", relationship: toLicensedRelationship({ tenantId, product: license.product }) },
      ],
    });
  }
  await emitEvent(transaction, {
    type: sweep.event.type,
    actor: SWEEPER_ACTOR,
    data: { ...licenseEventData(current), ...sweep.event.data },
  });
}
