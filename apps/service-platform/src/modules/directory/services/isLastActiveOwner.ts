import { lookupSubjects } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UserInTransactionInput } from "../interfaces/UserInTransactionInput.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/**
 * Whether an active user is the only active owner of its tenant, which the
 * tenant must keep (`409` `last_owner`). Owners are read from SpiceDB with
 * full consistency, their status from the database.
 *
 * @param context - The context of the request.
 * @param input - The transaction and the user.
 * @returns Whether the user is the last active owner, or the `500` of a failed SpiceDB call.
 */
export async function isLastActiveOwner(
  context: RequestContext,
  input: UserInTransactionInput,
): Promise<IResult<boolean, RequestError>> {
  const { user } = input;
  if (user.status !== "active") return ok(false);
  const owners = await lookupSubjects(context, {
    resource: { type: "tenant", id: user.tenantId },
    permission: "owner",
    subjectType: "user",
    consistency: { kind: "full" },
  });
  if (!owners.isOk) return err(spiceDbFailure(owners.error));
  if (!owners.value.includes(user.id)) return ok(false);
  const otherOwners = owners.value.filter((id) => id !== user.id);
  const activeOthers = await listActiveUserIds(input.transaction, { userIds: otherOwners });
  return ok(activeOthers.length === 0);
}
