import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { toSessionAttributes } from "./toSessionAttributes.ts";

/**
 * Turns a session of a user into its `sessions` resource, as listed under
 * the user; `links.self` is where it is revoked.
 *
 * @param context - The request context, whose session decides `isCurrent`.
 * @param session - The user's session to present.
 * @returns The JSON:API resource.
 */
export function toUserSessionResource(context: IRequestContext, session: ISession): IJsonApiResource {
  return {
    type: "sessions",
    id: session.id,
    attributes: toSessionAttributes(context, session),
    relationships: { user: { data: { type: "users", id: session.subjectId } } },
    links: { self: `/api/platform/v1/organization/users/${session.subjectId}/sessions/${session.id}` },
  };
}
