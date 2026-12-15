import { lookupSubjects } from "@fundusstack/authz";
import type { EventAudience, EventEnvelope } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { listActiveUserIds, listEveryActiveUserId } from "../../directory/index.ts";

/**
 * The users an event's `audience` names, each once: active users of the
 * event's tenant only, whatever ids and resources the publisher sent. A
 * `tenant` entry is every one of them, a `team` entry its members and those
 * of its subteams, a `permission` entry whoever SpiceDB grants it.
 */
export async function receiversOf(context: ApplicationContext, event: EventEnvelope): Promise<string[]> {
  const audience = event.audience ?? [];
  const tenantId = event.tenantId;
  if (audience.some((entry) => entry.kind === "tenant")) {
    return withTenantTransaction(context, { tenantId, work: listEveryActiveUserId });
  }
  const named = await Promise.all(audience.map((entry) => userIdsOf(context, entry)));
  const userIds = [...new Set(named.flat())];
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) => listActiveUserIds(transaction, { userIds }),
  });
}

/**
 * The users of one entry other than `tenant`. An entry SpiceDB refuses (an
 * unknown definition or permission) names nobody; every other failure is
 * thrown, so the outbox tries the event again.
 */
async function userIdsOf(context: ApplicationContext, entry: EventAudience): Promise<string[]> {
  if (entry.kind === "user") return [entry.id];
  if (entry.kind === "tenant") return [];
  const reference = entry.kind === "team" ? `team:${entry.id}` : entry.resource;
  const colon = reference.indexOf(":");
  if (colon <= 0) return [];
  return lookupSubjects(context, {
    resource: { type: reference.slice(0, colon), id: reference.slice(colon + 1) },
    permission: entry.kind === "team" ? "all_members" : entry.permission,
    subjectType: "user",
    consistency: { kind: "full" },
  }).catch((error: unknown) => {
    if (isRefused(error)) return [];
    throw error;
  });
}

/** Whether SpiceDB rejected the request itself, which a retry would not change. */
function isRefused(error: unknown): boolean {
  return error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 400;
}
