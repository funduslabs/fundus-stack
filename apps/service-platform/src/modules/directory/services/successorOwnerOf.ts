import { lookupSubjects } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/**
 * The owner of the tenant who takes over what a deleted user owned: its
 * longest-standing active owner other than that user, the one with the
 * lowest id (UUIDv7, so the earliest created). Owners are read from SpiceDB
 * with full consistency, their status from the database.
 *
 * @param transaction - The tenant's transaction.
 * @param deletedUserId - The user who is deleted.
 * @returns The id of the successor, `undefined` when the tenant has no other active owner, or the `500` of a failed SpiceDB call.
 */
export async function successorOwnerOf(
  transaction: ITenantTransaction,
  deletedUserId: string,
): Promise<IResult<string | undefined, IRequestError>> {
  const owners = await lookupSubjects(useSpiceDb(), {
    resource: { type: "tenant", id: transaction.tenantId },
    permission: "owner",
    subjectType: "user",
    consistency: { kind: "full" },
  });
  if (!owners.isOk) return err(spiceDbFailure(owners.error));
  const candidates = owners.value.filter((id) => id !== deletedUserId);
  const active = await listActiveUserIds(transaction, { userIds: candidates });
  return ok(active.toSorted()[0]);
}
