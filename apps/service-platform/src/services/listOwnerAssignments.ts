import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { ITransaction } from "../interfaces/ITransaction.ts";
import { listTargetAssignmentRows } from "../repositories/listTargetAssignmentRows.ts";
import { ownerRoleIdOf } from "./ownerRoleIdOf.ts";

/**
 * Every direct assignment of the built-in `owner` role, as the transaction
 * sees it, so a change can check that the organization keeps an owner.
 *
 * @param context - The request context with the tenant.
 * @param input - The transaction of the change.
 * @returns The assignments of `owner`, or the error of finding the role.
 */
export async function listOwnerAssignments(
  context: IRequestContext,
  input: ITransaction,
): Promise<IResult<IAssignment[], IRequestError>> {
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
