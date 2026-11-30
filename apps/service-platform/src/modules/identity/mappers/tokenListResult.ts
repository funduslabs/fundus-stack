import type { OperationResult } from "../../../http/dispatcher/interfaces/OperationResult.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { TokenListResultInput } from "../interfaces/TokenListResultInput.ts";
import { toTokenResource } from "./toTokenResource.ts";

/**
 * The `200` of a token list: the page as a collection document with the
 * requested sparse fieldsets and the paging links.
 */
export function tokenListResult(context: RequestContext, input: TokenListResultInput): OperationResult {
  const { page } = input;
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((token) =>
        applySparseFieldsets({ resource: toTokenResource(context, token), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
