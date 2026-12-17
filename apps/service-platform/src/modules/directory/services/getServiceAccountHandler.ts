import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { readServiceAccount } from "./readServiceAccount.ts";
import { requestedIncludes } from "./requestedIncludes.ts";
import { serviceAccountIncludesOf } from "./serviceAccountIncludesOf.ts";
import { singleServiceAccountIncludes } from "./singleServiceAccountIncludes.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetServiceAccountRequest } from "../interfaces/GetServiceAccountRequest.ts";

/**
 * `GET /organization/service-accounts/{id}`: one service account, with its
 * owner, teams, roles, permissions and effective permissions as `include` asks.
 */
export async function getServiceAccountHandler(
  context: RequestContext,
  input: GetServiceAccountRequest,
): Promise<OperationResult> {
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
}
