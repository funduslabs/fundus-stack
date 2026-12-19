import type { IJsonApiResource } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { toSessionAttributes } from "./toSessionAttributes.ts";

/**
 * Turns a session of a user into its `sessions` resource, as listed under
 * the user; `links.self` is where it is revoked.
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
