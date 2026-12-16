import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { parseInclude } from "../../../http/serverReaders.ts";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { listServiceAccounts } from "../services/listServiceAccounts.ts";
import { serviceAccountIncludes } from "../services/serviceAccountIncludes.ts";
import { serviceAccountIncludesOf } from "../services/serviceAccountIncludesOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountsRequest } from "../interfaces/ListServiceAccountsRequest.ts";

/**
 * `GET /organization/service-accounts`: a page of the service accounts the
 * principal may see, with their owners as `include` asks.
 */
export async function listServiceAccountsHandler(
  context: RequestContext,
  input: ListServiceAccountsRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: serviceAccountIncludes });
  const page = await listServiceAccounts(context, input.query);
  const includes = await serviceAccountIncludesOf(context, { serviceAccounts: page.rows, include });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((serviceAccount) => {
        const resource = toServiceAccountResource(context, serviceAccount);
        const relationships = includes.relationships.get(serviceAccount.id);
        return applySparseFieldsets({
          resource:
            relationships === undefined
              ? resource
              : { ...resource, relationships: { ...resource.relationships, ...relationships } },
          fieldsets,
        });
      }),
      url: context.url,
      included: includes.included,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
