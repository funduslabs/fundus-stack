import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { revokeUserApplication } from "../services/revokeUserApplication.ts";

/**
 * `DELETE /organization/users/{id}/applications/{applicationId}`: revokes
 * the user's authorisation of the application and its tokens.
 */
export const revokeUserApplicationHandler: OperationHandler<"revokeUserApplication"> = async (
  context,
  input,
) => {
  await revokeUserApplication(context, { userId: input.path.id, applicationId: input.path.applicationId });
  return { status: 204 };
};
