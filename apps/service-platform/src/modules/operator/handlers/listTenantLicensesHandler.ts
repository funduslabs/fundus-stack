import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import {
  includedProductsOf,
  listTenantLicenses,
  toTenantLicenseResource,
  viewLicenses,
} from "../../registry/index.ts";
import { tenantLicenseIncludes } from "../services/tenantLicenseIncludes.ts";

/**
 * `GET /tenants/{id}/licenses`: a page of a tenant's licenses (operators),
 * with their products as `include` asks.
 */
export const listTenantLicensesHandler: OperationHandler<"listTenantLicenses"> = async (context, input) => {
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
};
