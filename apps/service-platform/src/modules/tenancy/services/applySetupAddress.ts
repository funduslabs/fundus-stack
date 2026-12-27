import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IApplySetupAddressArgs } from "../interfaces/IApplySetupAddressArgs.ts";
import { findTenantByHost } from "../../../repositories/findTenantByHost.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";

/** The actor of the events of what the platform changes at its start. */
const START_ACTOR = { type: "system" } as const;

/**
 * Gives the tenant of `platform.setup` the address of the section and emits
 * `platform.tenant.updated` with `changed: ["host"]` and the tenant's current
 * `name`, `host`, `status` and demo mark when it differs. A new address is a new token issuer: the outbox consumers of the event end the
 * tenant's sessions and tokens, so everyone signs in again. An address
 * another tenant has fails the start (`500` `internal`). A tenant that is
 * being deleted keeps its address.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant and its configured address.
 * @returns Nothing, or why the address cannot be applied.
 */
export async function applySetupAddress(
  context: IWorkContext,
  input: IApplySetupAddressArgs,
): Promise<IResult<void, IRequestError>> {
  const { tenantId, host } = input;
  const other = await findTenantByHost({ host });
  if (other !== undefined && other.id !== tenantId) {
    return err({
      code: "internal",
      detail: `platform.setup.address ${host} is the address of another tenant.`,
    });
  }
  const changed = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<boolean, IRequestError>> => {
      const current = await lockTenant(transaction);
      if (current === undefined || current.host === host || current.status === "being_deleted")
        return ok(false);
      const updated = await updateTenantRow(transaction, { tenantId, changes: { host } });
      if (!updated.isOk) return updated;
      await emitEvent(transaction, {
        type: "platform.tenant.updated",
        actor: START_ACTOR,
        data: {
          tenantId,
          changed: ["host"],
          name: current.name,
          host,
          status: current.status,
          ...demoAttributesOf(current),
        },
      });
      return ok(true);
    },
  });
  if (!changed.isOk) return changed;
  if (changed.value) context.logger.info("address of the tenant of platform.setup changed", { tenantId });
  return ok(undefined);
}
