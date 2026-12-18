import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  parseInclude,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { listServiceAccounts } from "./listServiceAccounts.ts";
import { serviceAccountIncludes } from "./serviceAccountIncludes.ts";
import { serviceAccountIncludesOf } from "./serviceAccountIncludesOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListServiceAccountsRequest } from "../interfaces/ListServiceAccountsRequest.ts";

/**
 * `GET /organization/service-accounts`: a page of the service accounts the
 * principal may see, with their owners as `include` asks.
 */
export async function listServiceAccountsHandler(
  context: RequestContext,
  input: ListServiceAccountsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: serviceAccountIncludes });
  if (!include.isOk) return include;
  const page = await listServiceAccounts(context, input.query);
  if (!page.isOk) return page;
  const { rows, nextCursor, previousCursor } = page.value;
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
      ...(nextCursor === undefined ? {} : { nextCursor }),
      ...(previousCursor === undefined ? {} : { previousCursor }),
    }),
  });
}
