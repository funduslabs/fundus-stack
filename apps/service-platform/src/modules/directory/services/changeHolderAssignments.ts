import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IChangeHolderAssignmentsArgs } from "../interfaces/IChangeHolderAssignmentsArgs.ts";
import { assertOwnerRemains } from "./assertOwnerRemains.ts";
import { holderDescription } from "./holderDescription.ts";
import { holderExists } from "./holderExists.ts";

/**
 * Gives roles or permissions to a user, team or service account, or takes them away
 * (`relationships/roles`, `relationships/permissions`). Needs
 * `platform.manage_access` (`403`); a missing subject is `404`. Taking
 * away the last owner is `409` `last_owner`, and nothing changes: the
 * refusal rolls back what the transaction took.
 *
 * @param context - The context of the request.
 * @param input - The holder, the kind, the operation, the entries and the writes of access.
 * @returns Nothing, or why the change is refused.
 */
export async function changeHolderAssignments(
  context: IRequestContext,
  input: IChangeHolderAssignmentsArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_access" });
  if (!permitted.isOk) return permitted;
  const tenantId = tenant.value.id;
  const changed = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (!(await holderExists(context, { transaction, holder: input.holder }))) {
        return err(notFoundError(holderDescription(input.holder)));
      }
      const applied = await applyChange(context, transaction, input);
      if (!applied.isOk) return applied;
      await reserveQueuedRelationships(transaction);
      return ok(undefined);
    },
  });
  if (changed.isOk) await applyQueuedRelationships(context, { tenantId });
  return changed;
}

/** Gives or takes the entries; taking checks afterwards that an active owner remains. */
async function applyChange(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IChangeHolderAssignmentsArgs,
): Promise<IResult<void, IRequestError>> {
  const change = {
    transaction,
    subject: input.holder,
    kind: input.kind,
    entries: input.entries,
    pointer: "/data",
  };
  if (input.operation === "give") return input.access.giveAssignments(context, change);
  const taken = await input.access.takeAssignments(context, change);
  if (!taken.isOk) return taken;
  return taken.value.isOwnerRemoved ? assertOwnerRemains(context, { transaction }) : ok(undefined);
}
