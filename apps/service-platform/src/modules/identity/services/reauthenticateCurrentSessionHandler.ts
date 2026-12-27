import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toSessionResource } from "./toSessionResource.ts";
import { reauthenticateCurrentSession } from "./reauthenticateCurrentSession.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IReauthenticateCurrentSessionRequest } from "../interfaces/IReauthenticateCurrentSessionRequest.ts";

/**
 * `POST /auth/sessions/current/reauthenticate`: confirms the session with a factor.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session was not confirmed.
 */
export async function reauthenticateCurrentSessionHandler(
  context: IRequestContext,
  input: IReauthenticateCurrentSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { code, recoveryCode } = input.body.data.attributes;
  const session = await reauthenticateCurrentSession(context, { code, recoveryCode });
  if (!session.isOk) return session;
  return ok({
    status: 200,
    document: createResourceDocument({ resource: toSessionResource(context, session.value) }),
  });
}
