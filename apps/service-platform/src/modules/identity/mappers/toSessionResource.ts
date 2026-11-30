import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { toSessionAttributes } from "./toSessionAttributes.ts";

/**
 * Turns the session of the request into its `sessions` resource.
 */
export function toSessionResource(context: RequestContext, session: Session): JsonApiResource {
  return {
    type: "sessions",
    id: session.id,
    attributes: toSessionAttributes(context, session),
    relationships: {
      user: { data: session.principalType === "user" ? { type: "users", id: session.subjectId } : null },
    },
    links: { self: "/api/platform/v1/auth/sessions/current" },
  };
}
