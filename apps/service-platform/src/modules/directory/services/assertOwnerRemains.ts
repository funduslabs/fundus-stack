import { lookupSubjects } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { listOwnerAssignments } from "../../../services/listOwnerAssignments.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Throws `409` `last_owner` unless the organization still has an active
 * owner after a change inside the transaction: a user given `owner`
 * directly, or a member of a team given it (with its subteams where the
 * assignment says so). Team members are read from SpiceDB with full
 * consistency, statuses from the database.
 */
export async function assertOwnerRemains(context: RequestContext, input: TransactionInput): Promise<void> {
  const assignments = orThrowHttpError(await listOwnerAssignments(context, input));
  const userIds = new Set<string>();
  for (const assignment of assignments) {
    if (assignment.subjectType === "user") userIds.add(assignment.subjectId);
    if (assignment.subjectType !== "team") continue;
    const members = unwrapSpiceDb(
      await lookupSubjects(context, {
        resource: { type: "team", id: assignment.subjectId },
        permission: assignment.includeSubteams ? "all_members" : "member",
        subjectType: "user",
        consistency: { kind: "full" },
      }),
    );
    for (const member of members) userIds.add(member);
  }
  const active = await listActiveUserIds(input.transaction, { userIds: [...userIds] });
  if (active.length > 0) return;
  throw new FundusError("last_owner", "The organization must keep an active owner.", {
    status: 409,
    details: { source: { pointer: "/data" } },
  });
}
