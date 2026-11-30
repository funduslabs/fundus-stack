import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { createServiceAccount } from "../services/createServiceAccount.ts";

/**
 * `POST /organization/service-accounts`: creates a service account.
 */
export const createServiceAccountHandler: OperationHandler<"createServiceAccount"> = async (
  context,
  input,
) => {
  const serviceAccount = await createServiceAccount(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toServiceAccountResource(context, serviceAccount) });
};
