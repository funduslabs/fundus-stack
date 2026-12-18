import { pageRowsInMemory } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListProductsQuery } from "../interfaces/ListProductsQuery.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { productSortValueOf } from "./productSortValueOf.ts";
import { isProductUsable } from "./isProductUsable.ts";
import { productViewsOf } from "./productViewsOf.ts";
import { usableProductsOf } from "./usableProductsOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the products of the installation by name, each with whether it is
 * enabled for the organization: every product for the owner and the admins,
 * only the usable ones for everybody else, and nothing for a caller who is
 * no member. `filter[enabled]` keeps the enabled products (or, `false`, the
 * others); `filter[usable]` those the caller may use (`isProductUsable`),
 * or the others.
 */
export async function listProducts(
  context: RequestContext,
  query: ListProductsQuery,
): Promise<ListPage<ProductView>> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_directory" }));
  const views = await usableProductsOf(context, await productViewsOf(context));
  const kept = await Promise.all(
    views.map(
      async (view) =>
        (query["filter[enabled]"] === undefined || view.enabled === query["filter[enabled]"]) &&
        (query["filter[usable]"] === undefined ||
          (await isProductUsable(context, view)) === query["filter[usable]"]),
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
