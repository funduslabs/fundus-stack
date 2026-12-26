import { lookupSubjects } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import { listOwnerAssignments } from "../../../services/listOwnerAssignments.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { IAssertOwnerRemainsArgs } from "../interfaces/IAssertOwnerRemainsArgs.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { lastOwnerError } from "./lastOwnerError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Refuses with `409` `last_owner` unless the organization still has an
 * active owner after a change inside the transaction: a user given `owner`
 * directly, or a member of a team given it (with its subteams where the
 * assignment says so). Team members are read from SpiceDB with full
 * consistency, statuses from the database.
 *
 * @param context - The context of the request.
 * @param input - The transaction of the change.
 * @returns Nothing, or the `409` when no active owner remains.
 */
export async function assertOwnerRemains(
  context: IRequestContext,
  input: IAssertOwnerRemainsArgs,
): Promise<IResult<void, IRequestError>> {
  const assignments = await listOwnerAssignments(context, input);
  if (!assignments.isOk) return assignments;
  const userIds = new Set<string>();
  for (const assignment of assignments.value) {
    const owners = await ownersOf(assignment);
    if (!owners.isOk) return owners;
    for (const owner of owners.value) userIds.add(owner);
  }
  const active = await listActiveUserIds(input.transaction, { userIds: [...userIds] });
  return active.length > 0 ? ok(undefined) : err(lastOwnerError("/data"));
}

/** The users an owner assignment makes owners: its user, or the members of its team. */
async function ownersOf(assignment: IAssignment): Promise<IResult<string[], IRequestError>> {
  if (assignment.subjectType === "user") return ok([assignment.subjectId]);
  if (assignment.subjectType !== "team") return ok([]);
  const members = await lookupSubjects(useSpiceDb(), {
    resource: { type: "team", id: assignment.subjectId },
    permission: assignment.shouldIncludeSubteams ? "all_members" : "member",
    subjectType: "user",
    consistency: { kind: "full" },
  });
  return members.isOk ? ok(members.value) : err(spiceDbFailure(members.error));
}
