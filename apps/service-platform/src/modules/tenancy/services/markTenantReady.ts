import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { hasOpenRelationships } from "../../../shared/outbox/hasOpenRelationships.ts";
import type { MarkTenantReadyInput } from "../interfaces/MarkTenantReadyInput.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";

/** The actor of `platform.tenant.ready`: the platform itself, not the operator who created the tenant. */
const SYSTEM_ACTOR = { type: "system" } as const;

/**
 * Makes a `setting_up` tenant `active` and emits `platform.tenant.ready`,
 * once. A tenant that is not `setting_up` any more, suspended by an
 * operator for example, stays as it is. With `waitForRelationships` the
 * tenant also stays as it is while its outbox holds relationship changes;
 * the result tells whether the tenant is set up.
 */
export async function markTenantReady(
  context: ApplicationContext,
  input: MarkTenantReadyInput,
): Promise<boolean> {
  const { tenantId, waitForRelationships } = input;
  const known = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockTenant(transaction);
      if (current === undefined) return undefined;
      if (current.status !== "setting_up") return true;
      if (waitForRelationships && (await hasOpenRelationships(transaction))) return false;
      await updateTenantRow(transaction, { tenantId, changes: { status: "active" } });
      await emitEvent(transaction, {
        type: "platform.tenant.ready",
        actor: SYSTEM_ACTOR,
        data: { tenantId },
      });
      return true;
    },
  });
  if (known === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  return known;
}
