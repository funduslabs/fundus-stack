import { applySparseFieldsets, createCollectionDocument, parseFieldsets } from "@fundusstack/server";
import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CredentialListResultInput } from "../interfaces/CredentialListResultInput.ts";
import { toCredentialResource } from "./toCredentialResource.ts";

/**
 * The `200` of a credential list: the page as a collection document with
 * the requested sparse fieldsets and the paging links.
 */
export function credentialListResult(
  context: RequestContext,
  input: CredentialListResultInput,
): OperationResult {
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
