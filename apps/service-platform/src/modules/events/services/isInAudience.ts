import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IEventAudience } from "@fundusstack/platform-sdk/core";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * Whether the stream's principal is one entry of an event's audience: any
 * principal of the tenant for `tenant`, the user or service account itself
 * for `user`, a member of the team or its subteams for `team`, and whoever
 * SpiceDB grants the permission on the resource (`<type>:<id>`) for
 * `permission`. A check that fails counts as no, and is logged.
 *
 * @param context - The context of the stream's request, which names its principal.
 * @param entry - One entry of the event's `audience`.
 * @returns Whether the principal belongs to that entry.
 */
export async function isInAudience(context: IRequestContext, entry: IEventAudience): Promise<boolean> {
  if (entry.kind === "tenant") return true;
  const subject = subjectOf(context);
  if (subject === undefined) return false;
  if (entry.kind === "user") return subject.id === entry.id;
  const resource = entry.kind === "team" ? { type: "team", id: entry.id } : resourceOf(entry.resource);
  if (resource === undefined) return false;
  const permission = entry.kind === "team" ? "all_members" : entry.permission;
  const allowed = await hasResourcePermission(context, { resource, permission });
  if (allowed.isOk) return allowed.value;
  context.logger.warn("audience of an event not checked", { error: allowed.error });
  return false;
}

/** Splits `<type>:<id>` at its first colon. */
function resourceOf(reference: string): IObjectReference | undefined {
  const colon = reference.indexOf(":");
  if (colon <= 0) return undefined;
  return { type: reference.slice(0, colon), id: reference.slice(colon + 1) };
}
