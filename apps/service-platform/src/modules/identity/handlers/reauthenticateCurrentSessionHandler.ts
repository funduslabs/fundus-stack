import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { toSessionResource } from "../mappers/toSessionResource.ts";
import { reauthenticateCurrentSession } from "../services/reauthenticateCurrentSession.ts";

/**
 * `POST /auth/sessions/current/reauthenticate`: confirms the session with a factor.
 */
export const reauthenticateCurrentSessionHandler: OperationHandler<"reauthenticateCurrentSession"> = async (
  context,
  input,
) => {
  const { code, recoveryCode } = input.body.data.attributes;
  const session = await reauthenticateCurrentSession(context, { code, recoveryCode });
  return { status: 200, document: createResourceDocument({ resource: toSessionResource(context, session) }) };
};
