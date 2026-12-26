import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  type IListPage,
  pageRowsInMemory,
  readListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IListProductsQuery } from "../interfaces/IListProductsQuery.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProductView } from "../interfaces/IProductView.ts";
import { productSortValueOf } from "./productSortValueOf.ts";
import { isProductUsable } from "./isProductUsable.ts";
import { productViewsOf } from "./productViewsOf.ts";
import { usableProductsOf } from "./usableProductsOf.ts";

/**
 * Lists the products of the installation by name, each with whether it is
 * enabled for the organization: every product for the owner and the admins,
 * only the usable ones for everybody else, and nothing for a caller who is
 * no member. `filter[isEnabled]` keeps the enabled products (or, `false`, the
 * others); `filter[isUsable]` those the caller may use (`isProductUsable`),
 * or the others.
 *
 * @param context - The request context.
 * @param query - The filters, the sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listProducts(
  context: IRequestContext,
  query: IListProductsQuery,
): Promise<IResult<IListPage<IProductView>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const views = await productViewsOf(context);
  if (!views.isOk) return views;
  const usable = await usableProductsOf(context, views.value);
  if (!usable.isOk) return usable;
  const rows = await filteredProductsOf(context, { views: usable.value, query });
  if (!rows.isOk) return rows;
  return readListPage({
    query,
    sortable: ["name"],
    defaultSort: [{ field: "name", direction: "ascending" }],
    timestampFields: [],
    readRows: async (request) => pageRowsInMemory({ rows: rows.value, request, valueOf: productSortValueOf }),
    valueOf: productSortValueOf,
  });
}

/** The products that pass `filter[isEnabled]` and `filter[isUsable]`. */
async function filteredProductsOf(
  context: IRequestContext,
  input: { readonly views: readonly IProductView[]; readonly query: IListProductsQuery },
): Promise<IResult<IProductView[], IRequestError>> {
  const isEnabled = input.query["filter[isEnabled]"];
  const isUsable = input.query["filter[isUsable]"];
  const views = input.views.filter((view) => isEnabled === undefined || view.isEnabled === isEnabled);
  if (isUsable === undefined) return ok(views);
  const checked = await Promise.all(views.map((view) => isProductUsable(context, view)));
  const failed = checked.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return failed;
  return ok(
    views.filter((_view, index) => checked[index]?.isOk === true && checked[index].value === isUsable),
  );
}
