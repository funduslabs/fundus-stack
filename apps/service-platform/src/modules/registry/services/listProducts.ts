import type { ListProductsQueryParameters } from "../../../generated/interfaces/ListProductsQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { pageRowsInMemory } from "../../../http/jsonApi/pageRowsInMemory.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { hasTenantPermission, holdsPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { productSortValueOf } from "../mappers/productSortValueOf.ts";
import { productViewsOf } from "./productViewsOf.ts";

/**
 * Lists the products offered to the organization (every configured
 * product, ADR G-0012 §12.1) with its licenses, by name: members see
 * them, for others the list is empty. `filter[licensed]` keeps products
 * whose license gives access (or, `false`, the others); `filter[usable]`
 * those licensed whose `<namespace>.use` the caller holds (or the others).
 */
export async function listProducts(
  context: RequestContext,
  query: ListProductsQueryParameters,
): Promise<ListPage<ProductView>> {
  const member = await hasTenantPermission(context, { permission: "member" });
  const now = new Date();
  const views = member ? await productViewsOf(context) : [];
  const licensed = (view: ProductView): boolean =>
    view.license !== undefined && licenseGivesAccess(licenseStatusOf(view.license, now));
  const usable = async (view: ProductView): Promise<boolean> =>
    licensed(view) &&
    view.product.manifest !== undefined &&
    (await holdsPermission(context, { permissionId: `${view.product.namespace}.use` }));
  const kept = await Promise.all(
    views.map(
      async (view) =>
        (query["filter[licensed]"] === undefined || licensed(view) === query["filter[licensed]"]) &&
        (query["filter[usable]"] === undefined || (await usable(view)) === query["filter[usable]"]),
    ),
  );
  const rows = views.filter((_view, index) => kept[index] === true);
  return readListPage({
    query,
    sortable: ["name"],
    defaultSort: [{ field: "name", direction: "ascending" }],
    timestampFields: [],
    readRows: async (request) => pageRowsInMemory({ rows, request, valueOf: productSortValueOf }),
    valueOf: productSortValueOf,
  });
}
