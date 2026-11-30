import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { pageRowsInMemory } from "../../../http/jsonApi/pageRowsInMemory.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { License } from "../interfaces/License.ts";
import type { ListTenantLicensesInput } from "../interfaces/ListTenantLicensesInput.ts";
import { licenseSortValueOf } from "../mappers/licenseSortValueOf.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { findLicenses } from "../repositories/findLicenses.ts";

/**
 * Lists a tenant's licenses for operators, filtered by product, shown
 * status and source, sorted and paged; oldest first by default. An
 * unknown tenant has none. A tenant has at most one license per product,
 * so the list is paged in memory.
 */
export async function listTenantLicenses(
  context: RequestContext,
  input: ListTenantLicensesInput,
): Promise<ListPage<License>> {
  const filters = parseFilters(input.query);
  const now = new Date();
  const licenses = (
    await withTenantTransaction(context, {
      tenantId: input.tenantId,
      work: (transaction) => findLicenses(transaction),
    })
  ).filter(
    (license) =>
      (filters["product"] === undefined || filters["product"].includes(license.product)) &&
      (filters["status"] === undefined || filters["status"].includes(licenseStatusOf(license, now))) &&
      (filters["source"] === undefined || filters["source"].includes(license.source)),
  );
  return readListPage({
    query: input.query,
    sortable: ["createdAt"],
    defaultSort: [{ field: "createdAt", direction: "ascending" }],
    timestampFields: ["createdAt"],
    readRows: async (request) => pageRowsInMemory({ rows: licenses, request, valueOf: licenseSortValueOf }),
    valueOf: licenseSortValueOf,
  });
}
