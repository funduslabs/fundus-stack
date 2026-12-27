import {
  applySparseFieldsets,
  createCollectionDocument,
  type IOperationResult,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IPageResultOfArgs } from "../interfaces/IPageResultOfArgs.ts";

/**
 * The `200` of a list: the page as a collection document with its links.
 *
 * @param context - The context of the request.
 * @param input - The page, the query and how a row becomes a resource.
 * @returns The operation result.
 */
export function pageResultOf<TRow>(
  context: IRequestContext,
  input: IPageResultOfArgs<TRow>,
): IOperationResult {
  const { page } = input;
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((row) => applySparseFieldsets({ resource: input.toResource(row), fieldsets })),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
