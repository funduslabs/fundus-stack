import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ChangeHolderAssignmentsInput } from "../interfaces/ChangeHolderAssignmentsInput.ts";
import { assertOwnerRemains } from "./assertOwnerRemains.ts";
import { holderDescription } from "./holderDescription.ts";
import { holderExists } from "./holderExists.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_access" }));
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (!(await holderExists(context, { transaction, holder: input.holder }))) {
        throw toHttpError(notFoundError(holderDescription(input.holder)));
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
