import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  parseInclude,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { listServiceAccounts } from "./listServiceAccounts.ts";
import { SERVICE_ACCOUNT_INCLUDES } from "./SERVICE_ACCOUNT_INCLUDES.ts";
import { serviceAccountIncludesOf } from "./serviceAccountIncludesOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListServiceAccountsRequest } from "../interfaces/IListServiceAccountsRequest.ts";

/**
 * `GET /organization/service-accounts`: a page of the service accounts the
 * principal may see, with their owners as `include` asks.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The filter, sort, page, `include` and `fields` parameters.
 * @returns The `200` answer with the page, or why the query was refused.
 */
export async function listServiceAccountsHandler(
  context: IRequestContext,
  input: IListServiceAccountsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: SERVICE_ACCOUNT_INCLUDES });
  if (!include.isOk) return include;
  const page = await listServiceAccounts(context, input.query);
  if (!page.isOk) return page;
  const { rows, nextCursor, previousCursor, total } = page.value;
  const includes = await serviceAccountIncludesOf(context, { serviceAccounts: rows, include: include.value });
  if (!includes.isOk) return includes;
  const { relationships, included } = includes.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: rows.map((serviceAccount) => {
        const resource = toServiceAccountResource(context, serviceAccount);
        const linkage = relationships.get(serviceAccount.id);
        return applySparseFieldsets({
          resource:
            linkage === undefined
              ? resource
              : { ...resource, relationships: { ...resource.relationships, ...linkage } },
          fieldsets,
        });
      }),
      url: context.url,
      included,
      total,
      ...(nextCursor === undefined ? {} : { nextCursor }),
      ...(previousCursor === undefined ? {} : { previousCursor }),
    }),
  });
}
