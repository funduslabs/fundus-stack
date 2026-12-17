import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ChangeHolderAssignmentsInput } from "../interfaces/ChangeHolderAssignmentsInput.ts";
import { assertOwnerRemains } from "./assertOwnerRemains.ts";
import { holderDescription } from "./holderDescription.ts";
import { holderExists } from "./holderExists.ts";

/**
 * Gives roles or permissions to a user, team or service account, or takes them away
 * (`relationships/roles`, `relationships/permissions`). Needs
 * `platform.manage_access` (`403`); a missing subject is `404`. Taking
 * away the last owner is `409` `last_owner`, and nothing changes.
 */
export async function changeHolderAssignments(
  context: RequestContext,
  input: ChangeHolderAssignmentsInput,
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_access" });
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (!(await holderExists(context, { transaction, holder: input.holder }))) {
        throw notFoundError(holderDescription(input.holder));
      }
      const change = {
        transaction,
        subject: input.holder,
        kind: input.kind,
        entries: input.entries,
        pointer: "/data",
      };
      if (input.operation === "give") {
        await input.access.giveAssignments(context, change);
        await reserveQueuedRelationships(transaction);
        return;
      }
      const taken = await input.access.takeAssignments(context, change);
      if (taken.ownerRemoved) await assertOwnerRemains(context, { transaction });
      await reserveQueuedRelationships(transaction);
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
