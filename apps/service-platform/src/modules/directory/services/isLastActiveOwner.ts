import { lookupSubjects } from "@fundusstack/authz";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UserInTransactionInput } from "../interfaces/UserInTransactionInput.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Whether an active user is the only active owner of its tenant, which the
 * tenant must keep (`409` `last_owner`). Owners are read from SpiceDB with
 * full consistency, their status from the database.
 */
export async function isLastActiveOwner(
  context: RequestContext,
  input: UserInTransactionInput,
): Promise<boolean> {
  const { user } = input;
  if (user.status !== "active") return false;
  const owners = unwrapSpiceDb(
    await lookupSubjects(context, {
      resource: { type: "tenant", id: user.tenantId },
      permission: "owner",
      subjectType: "user",
      consistency: { kind: "full" },
    }),
  );
  if (!owners.includes(user.id)) return false;
  const otherOwners = owners.filter((id) => id !== user.id);
  const activeOthers = await listActiveUserIds(input.transaction, { userIds: otherOwners });
  return activeOthers.length === 0;
}
