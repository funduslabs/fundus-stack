import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { listUserMfaFactors } from "../services/listUserMfaFactors.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserMfaFactorsRequest } from "../interfaces/ListUserMfaFactorsRequest.ts";

/**
 * `GET /organization/users/{id}/mfa`: a page of the user's authenticator apps.
 */
export async function listUserMfaFactorsHandler(
  context: RequestContext,
  input: ListUserMfaFactorsRequest,
): Promise<OperationResult> {
  const page = await listUserMfaFactors(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((factor) =>
        applySparseFieldsets({ resource: toMfaFactorResource(context, factor), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
