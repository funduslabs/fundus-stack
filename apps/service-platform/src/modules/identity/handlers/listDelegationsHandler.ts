import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListDelegationsRequest } from "../interfaces/ListDelegationsRequest.ts";
import { toDelegationResource } from "../mappers/toDelegationResource.ts";
import { listDelegations } from "../services/listDelegations.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";

/**
 * `GET /auth/delegations`: a page of the caller's own delegations that have not expired.
 */
export async function listDelegationsHandler(
  context: RequestContext,
  input: ListDelegationsRequest,
): Promise<OperationResult> {
  const page = await listDelegations(context, { userId: ownUserIdOf(context), query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((delegation) =>
        applySparseFieldsets({ resource: toDelegationResource(delegation), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
