import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { toSessionAttributes } from "./toSessionAttributes.ts";

/**
 * Turns the session of the request into its `sessions` resource.
 *
 * @param context - The request context, whose session decides `isCurrent`.
 * @param session - The session of the request.
 * @returns The JSON:API resource.
 */
export function toSessionResource(context: IRequestContext, session: ISession): IJsonApiResource {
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
