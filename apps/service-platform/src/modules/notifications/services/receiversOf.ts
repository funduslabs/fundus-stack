import { isSpiceDbInvalidArgument, lookupSubjects } from "@fundusstack/server-sdk/spicedb";
import {
  err,
  type IEventAudience,
  type IEventEnvelope,
  type IResult,
  ok,
} from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { listEveryActiveUserId } from "../../../repositories/listEveryActiveUserId.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * The users an event's `audience` names, each once: active users of the
 * event's tenant only, whatever ids and resources the publisher sent. A
 * `tenant` entry is every one of them, a `team` entry its members and those
 * of its subteams, a `permission` entry whoever SpiceDB grants it.
 *
 * @param context - The context of the work, used to query the database and SpiceDB.
 * @param event - The event whose `audience` and tenant are resolved.
 * @returns The ids of the users, or the error of a failed SpiceDB lookup.
 */
export async function receiversOf(
  context: IWorkContext,
  event: IEventEnvelope,
): Promise<IResult<string[], IRequestError>> {
  const audience = event.audience ?? [];
  const tenantId = event.tenantId;
  if (audience.some((entry) => entry.kind === "tenant")) {
    return ok(await withTenantTransaction(context, { tenantId, work: listEveryActiveUserId }));
  }
  const named = await Promise.all(audience.map((entry) => userIdsOf(entry)));
  const failed = named.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return failed;
  const userIds = [...new Set(named.flatMap((result) => (result.isOk ? result.value : [])))];
  return ok(
    await withTenantTransaction(context, {
      tenantId,
      work: (transaction) => listActiveUserIds(transaction, { userIds }),
    }),
  );
}

/**
 * The users of one entry other than `tenant`. An entry SpiceDB refuses (an
 * unknown definition or permission) names nobody; every other failure is
 * returned, so the outbox tries the event again.
 */
async function userIdsOf(entry: IEventAudience): Promise<IResult<string[], IRequestError>> {
  if (entry.kind === "user") return ok([entry.id]);
  if (entry.kind === "tenant") return ok([]);
  const reference = entry.kind === "team" ? `team:${entry.id}` : entry.resource;
  const colon = reference.indexOf(":");
  if (colon <= 0) return ok([]);
  const userIds = await lookupSubjects(useSpiceDb(), {
    resource: { type: reference.slice(0, colon), id: reference.slice(colon + 1) },
    permission: entry.kind === "team" ? "all_members" : entry.permission,
    subjectType: "user",
    consistency: { kind: "full" },
  });
  // SpiceDB rejecting the request itself is not changed by a retry.
  if (userIds.isOk) return userIds;
  return isSpiceDbInvalidArgument(userIds.error) ? ok([]) : err(spiceDbFailure(userIds.error));
}
