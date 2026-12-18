import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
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
 * the result tells whether the tenant is set up. An unknown tenant is `404`.
 *
 * @param context - The application context.
 * @param input - The tenant and whether to wait for its relationships.
 * @returns Whether the tenant is set up, or why it could not be marked.
 */
export function markTenantReady(
  context: ApplicationContext,
  input: MarkTenantReadyInput,
): Promise<IResult<boolean, RequestError>> {
  const { tenantId, waitForRelationships } = input;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<boolean, RequestError>> => {
      const current = await lockTenant(transaction);
      if (current === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
      if (current.status !== "setting_up") return ok(true);
      if (waitForRelationships && (await hasOpenRelationships(transaction))) return ok(false);
      const updated = await updateTenantRow(transaction, { tenantId, changes: { status: "active" } });
      if (!updated.isOk) return updated;
      await emitEvent(transaction, {
        type: "platform.tenant.ready",
        actor: SYSTEM_ACTOR,
        data: { tenantId },
      });
      return ok(true);
    },
  });
}
