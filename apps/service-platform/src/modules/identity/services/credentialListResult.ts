import { applySparseFieldsets, createCollectionDocument, parseFieldsets } from "@fundusstack/server-sdk/http";
import type { IOperationResult } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICredentialListResultArgs } from "../interfaces/ICredentialListResultArgs.ts";
import { toCredentialResource } from "./toCredentialResource.ts";

/**
 * The `200` of a credential list: the page as a collection document with
 * the requested sparse fieldsets and the paging links.
 *
 * @param context - The request context, whose URL the links are built from.
 * @param input - The page of credentials and the query with the sparse fieldsets.
 * @returns The operation result with status `200`.
 */
export function credentialListResult(
  context: IRequestContext,
  input: ICredentialListResultArgs,
): IOperationResult {
  const { page } = input;
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((credential) =>
        applySparseFieldsets({ resource: toCredentialResource(context, credential), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
