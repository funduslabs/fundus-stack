import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { includedProductsOf } from "../services/includedProductsOf.ts";
import { licenseIncludes } from "../services/licenseIncludes.ts";
import { listLicenses } from "../services/listLicenses.ts";
import { viewLicenses } from "../services/viewLicenses.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListLicensesRequest } from "../interfaces/ListLicensesRequest.ts";

/**
 * `GET /organization/licenses`: a page of the organization's licenses, with
 * their products as `include` asks.
 */
export async function listLicensesHandler(
  context: RequestContext,
  input: ListLicensesRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: licenseIncludes });
  const page = await listLicenses(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: (await viewLicenses(context, page.rows)).map((view) =>
        applySparseFieldsets({ resource: toLicenseResource(context, view), fieldsets }),
      ),
      url: context.url,
      included: include.includes("product") ? includedProductsOf(context, page.rows) : [],
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
