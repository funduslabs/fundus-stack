import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { ApplySetupAddressInput } from "../interfaces/ApplySetupAddressInput.ts";
import { findTenantByHost } from "../../../repositories/findTenantByHost.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";

/** The actor of the events of what the platform changes at its start. */
const START_ACTOR = { type: "system" } as const;

/**
 * Gives the tenant of `platform.setup` the address of the section and emits
 * `platform.tenant.updated` with `changed: ["host"]` when it differs. A new
 * address is a new token issuer: the outbox consumers of the event end the
 * tenant's sessions and tokens, so everyone signs in again. An address
 * another tenant has fails the start. A tenant that is being deleted keeps its
 * address.
 */
export async function applySetupAddress(
  context: ApplicationContext,
  input: ApplySetupAddressInput,
): Promise<void> {
  const { tenantId, host } = input;
  const other = await findTenantByHost(context, { host });
  if (other !== undefined && other.id !== tenantId) {
    throw new Error(`platform.setup.address ${host} is the address of another tenant.`);
  }
  const changed = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockTenant(transaction);
      if (current === undefined || current.host === host || current.status === "being_deleted") return false;
      await updateTenantRow(transaction, { tenantId, changes: { host } });
      await emitEvent(transaction, {
        type: "platform.tenant.updated",
        actor: START_ACTOR,
        data: { tenantId, changed: ["host"], status: current.status },
      });
      return true;
    },
  });
  if (changed) context.logger.info("address of the tenant of platform.setup changed", { tenantId });
}
