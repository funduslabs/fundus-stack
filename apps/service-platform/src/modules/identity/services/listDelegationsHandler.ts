import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListDelegationsRequest } from "../interfaces/IListDelegationsRequest.ts";
import { toDelegationResource } from "./toDelegationResource.ts";
import { listDelegations } from "./listDelegations.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";

/**
 * `GET /auth/delegations`: a page of the caller's own delegations that have not expired.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listDelegationsHandler(
  context: IRequestContext,
  input: IListDelegationsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const listed = await listDelegations(context, { userId: userId.value, query: input.query });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((delegation) =>
        applySparseFieldsets({ resource: toDelegationResource(delegation), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
