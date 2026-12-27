import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { readServiceAccount } from "./readServiceAccount.ts";
import { requestedIncludes } from "./requestedIncludes.ts";
import { serviceAccountIncludesOf } from "./serviceAccountIncludesOf.ts";
import { SINGLE_SERVICE_ACCOUNT_INCLUDES } from "./SINGLE_SERVICE_ACCOUNT_INCLUDES.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetServiceAccountRequest } from "../interfaces/IGetServiceAccountRequest.ts";

/**
 * `GET /organization/service-accounts/{id}`: one service account, with its
 * owner, teams, roles, permissions and effective permissions as `include` asks.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the service account and the `include` and `fields` parameters.
 * @returns The `200` answer with the service account, or why it cannot be read.
 */
export async function getServiceAccountHandler(
  context: IRequestContext,
  input: IGetServiceAccountRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const serviceAccount = await readServiceAccount(context, { serviceAccountId: input.path.id });
  if (!serviceAccount.isOk) return serviceAccount;
  const includes = await serviceAccountIncludesOf(context, {
    serviceAccounts: [serviceAccount.value],
    include: requestedIncludes(input.query.include, SINGLE_SERVICE_ACCOUNT_INCLUDES),
  });
  if (!includes.isOk) return includes;
  const relationships = includes.value.relationships.get(serviceAccount.value.id);
  return ok(
    createResourceResult({
      status: 200,
      resource: toServiceAccountResource(context, serviceAccount.value),
      fieldsets: parseFieldsets(input.query),
      ...(relationships === undefined ? {} : { includedRelationships: relationships }),
      included: includes.value.included,
    }),
  );
}
