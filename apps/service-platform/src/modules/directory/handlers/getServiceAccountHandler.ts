import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { readServiceAccount } from "../services/readServiceAccount.ts";
import { requestedIncludes } from "../services/requestedIncludes.ts";
import { serviceAccountIncludesOf } from "../services/serviceAccountIncludesOf.ts";
import { singleServiceAccountIncludes } from "../services/singleServiceAccountIncludes.ts";

/**
 * `GET /organization/service-accounts/{id}`: one service account, with its
 * owner, teams, roles, permissions and effective permissions as `include` asks.
 */
export const getServiceAccountHandler: OperationHandler<"getServiceAccount"> = async (context, input) => {
  const serviceAccount = await readServiceAccount(context, { serviceAccountId: input.path.id });
  const includes = await serviceAccountIncludesOf(context, {
    serviceAccounts: [serviceAccount],
    include: requestedIncludes(input.query.include, singleServiceAccountIncludes),
  });
  const relationships = includes.relationships.get(serviceAccount.id);
  return createResourceResult({
    status: 200,
    resource: toServiceAccountResource(context, serviceAccount),
    fieldsets: parseFieldsets(input.query),
    ...(relationships === undefined ? {} : { includedRelationships: relationships }),
    included: includes.included,
  });
};
