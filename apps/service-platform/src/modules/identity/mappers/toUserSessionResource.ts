import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { toSessionAttributes } from "./toSessionAttributes.ts";

/**
 * Turns a session of a user into its `sessions` resource, as listed under
 * the user; `links.self` is where it is revoked.
 */
export function toUserSessionResource(context: RequestContext, session: Session): JsonApiResource {
  return {
    type: "sessions",
    id: session.id,
    attributes: toSessionAttributes(context, session),
    relationships: { user: { data: { type: "users", id: session.subjectId } } },
    links: { self: `/api/platform/v1/organization/users/${session.subjectId}/sessions/${session.id}` },
  };
}
