import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  parseInclude,
} from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { includedProductsOf } from "../services/includedProductsOf.ts";
import { licenseIncludes } from "../services/licenseIncludes.ts";
import { listLicenses } from "../services/listLicenses.ts";
import { viewLicenses } from "../services/viewLicenses.ts";

/**
 * `GET /organization/licenses`: a page of the organization's licenses, with
 * their products as `include` asks.
 */
export const listLicensesHandler: OperationHandler<"listLicenses"> = async (context, input) => {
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
};
