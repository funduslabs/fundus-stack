import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import { toSessionResource } from "../mappers/toSessionResource.ts";
import { reauthenticateCurrentSession } from "../services/reauthenticateCurrentSession.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ReauthenticateCurrentSessionRequest } from "../interfaces/ReauthenticateCurrentSessionRequest.ts";

/**
 * `POST /auth/sessions/current/reauthenticate`: confirms the session with a factor.
 */
export async function reauthenticateCurrentSessionHandler(
  context: RequestContext,
  input: ReauthenticateCurrentSessionRequest,
): Promise<OperationResult> {
  const { code, recoveryCode } = input.body.data.attributes;
  const session = await reauthenticateCurrentSession(context, { code, recoveryCode });
  return { status: 200, document: createResourceDocument({ resource: toSessionResource(context, session) }) };
}
