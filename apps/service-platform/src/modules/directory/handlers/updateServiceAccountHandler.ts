import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { updateServiceAccount } from "../services/updateServiceAccount.ts";

/**
 * `PATCH /organization/service-accounts/{id}`: changes, suspends or reactivates a service account.
 */
export const updateServiceAccountHandler: OperationHandler<"updateServiceAccount"> = async (
  context,
  input,
) => {
  const serviceAccount = await updateServiceAccount(context, {
    serviceAccountId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toServiceAccountResource(context, serviceAccount) });
};
