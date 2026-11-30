import type { ListLicensesQueryParameters } from "../../../generated/interfaces/ListLicensesQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { pageRowsInMemory } from "../../../http/jsonApi/pageRowsInMemory.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { License } from "../interfaces/License.ts";
import { licenseSortValueOf } from "../mappers/licenseSortValueOf.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { findLicenses } from "../repositories/findLicenses.ts";
import { licenseReaderOf } from "./licenseReaderOf.ts";

/**
 * Lists the organization's licenses the principal may read (members all,
 * a product principal those of its own product, others none), filtered
 * by product and shown status, sorted and paged; oldest first by default.
 * An organization has at most one license per product, so the list is
 * paged in memory.
 */
export async function listLicenses(
  context: RequestContext,
  query: ListLicensesQueryParameters,
): Promise<ListPage<License>> {
  const tenantId = requestTenantOf(context).id;
  const reader = await licenseReaderOf(context);
  const filters = parseFilters(query);
  const now = new Date();
  const licenses =
    reader.kind === "none"
      ? []
      : (
          await withTenantTransaction(context, { tenantId, work: (transaction) => findLicenses(transaction) })
        ).filter(
          (license) =>
            (reader.kind === "all" || license.product === reader.product) &&
            (filters["product"] === undefined || filters["product"].includes(license.product)) &&
            (filters["status"] === undefined || filters["status"].includes(licenseStatusOf(license, now))),
        );
  return readListPage({
    query,
    sortable: ["createdAt"],
    defaultSort: [{ field: "createdAt", direction: "ascending" }],
    timestampFields: ["createdAt"],
    readRows: async (request) => pageRowsInMemory({ rows: licenses, request, valueOf: licenseSortValueOf }),
    valueOf: licenseSortValueOf,
  });
}
