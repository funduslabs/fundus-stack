import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListIdentityProvidersRequest } from "../interfaces/IListIdentityProvidersRequest.ts";
import { listIdentityProviders } from "./listIdentityProviders.ts";
import { toIdentityProviderResource } from "./toIdentityProviderResource.ts";

/**
 * `GET /identity-providers`: a page of the organization's identity providers.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function listIdentityProvidersHandler(
  context: IRequestContext,
  input: IListIdentityProvidersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const listed = await listIdentityProviders(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((provider) =>
        applySparseFieldsets({ resource: toIdentityProviderResource(tenant.value, provider), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
