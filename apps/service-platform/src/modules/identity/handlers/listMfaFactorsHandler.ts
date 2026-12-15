import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { listUserMfaFactors } from "../services/listUserMfaFactors.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListMfaFactorsRequest } from "../interfaces/ListMfaFactorsRequest.ts";

/**
 * `GET /auth/mfa-factors`: a page of the caller's own authenticator apps.
 */
export async function listMfaFactorsHandler(
  context: RequestContext,
  input: ListMfaFactorsRequest,
): Promise<OperationResult> {
  const page = await listUserMfaFactors(context, { userId: ownUserIdOf(context), query: input.query });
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
