import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  type IListPage,
  pageRowsInMemory,
  readListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTenantProductsArgs } from "../interfaces/IListTenantProductsArgs.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
import { tenantProductSortValueOf } from "./tenantProductSortValueOf.ts";
import { tenantProductViewsOf } from "./tenantProductViewsOf.ts";
import { withActiveUsers } from "./withActiveUsers.ts";

/**
 * Lists every product and extension of the installation by name, with
 * whether it is enabled for the tenant and, for each enabled one, how many
 * active users hold `<slug>.use` (operators). `filter[isEnabled]` keeps the
 * enabled products (or, `false`, the others). The caller checked the tenant.
 *
 * @param context - The request context.
 * @param input - The tenant, the query and the counter of the users.
 * @returns The page, or why it could not be read.
 */
export async function listTenantProducts(
  context: IRequestContext,
  input: IListTenantProductsArgs,
): Promise<IResult<IListPage<ITenantProductView>, IRequestError>> {
  const { tenantId, query, countActiveUsers } = input;
  const views = await tenantProductViewsOf(context, { tenantId });
  const rows = views.filter(
    (view) =>
      query["filter[isEnabled]"] === undefined ||
      (view.enabledAt !== undefined) === query["filter[isEnabled]"],
  );
  const page = await readListPage({
    query,
    sortable: ["name"],
    defaultSort: [{ field: "name", direction: "ascending" }],
    timestampFields: [],
    readRows: async (request) => pageRowsInMemory({ rows, request, valueOf: tenantProductSortValueOf }),
    valueOf: tenantProductSortValueOf,
  });
  if (!page.isOk) return page;
  const counted = await withActiveUsers({ tenantId, views: page.value.rows, countActiveUsers });
  return counted.isOk ? ok({ ...page.value, rows: counted.value }) : counted;
}
