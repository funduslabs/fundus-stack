import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { listTargetAssignmentRows } from "../repositories/listTargetAssignmentRows.ts";
import { ownerRoleIdOf } from "./ownerRoleIdOf.ts";

/**
 * Every direct assignment of the built-in `owner` role, as the transaction
 * sees it, so a change can check that the organization keeps an owner.
 */
export async function listOwnerAssignments(
  context: RequestContext,
  input: TransactionInput,
): Promise<Assignment[]> {
  return listTargetAssignmentRows(input.transaction, {
    kind: "role",
    targetId: await ownerRoleIdOf(context, input),
    sort: [{ field: "id", direction: "ascending" }],
  });
}
