import type { ObjectReference } from "@fundusstack/authz";
import { attempt, type EventAudience } from "@fundusstack/core";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";

/**
 * Whether the stream's principal is one entry of an event's audience: any
 * principal of the tenant for `tenant`, the user or service account itself
 * for `user`, a member of the team or its subteams for `team`, and whoever
 * SpiceDB grants the permission on the resource (`<type>:<id>`) for
 * `permission`. A check that fails counts as no, and is logged.
 */
export async function isInAudience(context: RequestContext, entry: EventAudience): Promise<boolean> {
  if (entry.kind === "tenant") return true;
  const subject = subjectOf(context);
  if (subject === undefined) return false;
  if (entry.kind === "user") return subject.id === entry.id;
  const resource = entry.kind === "team" ? { type: "team", id: entry.id } : resourceOf(entry.resource);
  if (resource === undefined) return false;
  const permission = entry.kind === "team" ? "all_members" : entry.permission;
  const allowed = await attempt(() => hasResourcePermission(context, { resource, permission }));
  if (allowed.isOk) return allowed.value;
  context.logger.warn("audience of an event not checked", { error: allowed.error });
  return false;
}

/** Splits `<type>:<id>` at its first colon. */
function resourceOf(reference: string): ObjectReference | undefined {
  const colon = reference.indexOf(":");
  if (colon <= 0) return undefined;
  return { type: reference.slice(0, colon), id: reference.slice(colon + 1) };
}
