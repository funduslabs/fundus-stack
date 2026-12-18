import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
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
): Promise<IResult<Assignment[], IRequestError>> {
  const ownerRoleId = await ownerRoleIdOf(context, input);
  if (!ownerRoleId.isOk) return ownerRoleId;
  return ok(
    await listTargetAssignmentRows(input.transaction, {
      kind: "role",
      targetId: ownerRoleId.value,
      sort: [{ field: "id", direction: "ascending" }],
    }),
  );
}
