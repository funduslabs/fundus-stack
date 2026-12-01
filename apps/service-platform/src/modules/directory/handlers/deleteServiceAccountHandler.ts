import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteServiceAccount } from "../services/deleteServiceAccount.ts";

/**
 * `DELETE /organization/service-accounts/{id}`: deletes a service account; its tokens stop working.
 */
export const deleteServiceAccountHandler: OperationHandler<"deleteServiceAccount"> = async (
  context,
  input,
) => {
  await deleteServiceAccount(context, {
    serviceAccountId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
};
