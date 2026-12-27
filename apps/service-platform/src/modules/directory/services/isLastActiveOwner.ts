import { lookupSubjects } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IIsLastActiveOwnerArgs } from "../interfaces/IIsLastActiveOwnerArgs.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Whether an active user is the only active owner of its tenant, which the
 * tenant must keep (`409` `last_owner`). Owners are read from SpiceDB with
 * full consistency, their status from the database.
 *
 * @param input - The transaction and the user.
 * @returns Whether the user is the last active owner, or the `500` of a failed SpiceDB call.
 */
export async function isLastActiveOwner(
  input: IIsLastActiveOwnerArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { user } = input;
  if (user.status !== "active") return ok(false);
  const owners = await lookupSubjects(useSpiceDb(), {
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
