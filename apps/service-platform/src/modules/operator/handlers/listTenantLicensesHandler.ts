import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import {
  includedProductsOf,
  listTenantLicenses,
  toTenantLicenseResource,
  viewLicenses,
} from "../../registry/index.ts";
import { tenantLicenseIncludes } from "../services/tenantLicenseIncludes.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTenantLicensesRequest } from "../interfaces/ListTenantLicensesRequest.ts";

/**
 * `GET /tenants/{id}/licenses`: a page of a tenant's licenses (operators),
 * with their products as `include` asks.
 */
export async function listTenantLicensesHandler(
  context: RequestContext,
  input: ListTenantLicensesRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: tenantLicenseIncludes });
  const page = await listTenantLicenses(context, { tenantId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: (await viewLicenses(context, page.rows)).map((view) =>
        applySparseFieldsets({ resource: toTenantLicenseResource(context, view), fieldsets }),
      ),
      url: context.url,
      included: include.includes("product") ? includedProductsOf(context, page.rows) : [],
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
