import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { pageRowsInMemory } from "../../../http/jsonApi/pageRowsInMemory.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { ListUserApplicationsInput } from "../interfaces/ListUserApplicationsInput.ts";
import { authorizedApplicationSortValueOf } from "../mappers/authorizedApplicationSortValueOf.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";
import { userAllows } from "./userAllows.ts";

/**
 * Lists the applications a user has authorised, filtered by application
 * and product, sorted and paged; by default in the order of the first
 * consent. The user and admins with `platform.manage_users` see them;
 * anyone else gets an empty list. `include` is validated and not yet
 * answered.
 */
export async function listUserApplications(
  context: RequestContext,
  input: ListUserApplicationsInput,
): Promise<ListPage<AuthorizedApplication>> {
  parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  const permitted = await userAllows(context, { userId: input.userId, permission: "view_credentials" });
  const filters = parseFilters(input.query);
  const applications = filters["application"] ?? [];
  const products = filters["product"] ?? [];
  const rows = permitted ? await readAuthorizedApplications(context, { userId: input.userId }) : [];
  const matching = rows.filter(
    (row) =>
      (applications.length === 0 || applications.includes(row.application.id)) &&
      (products.length === 0 || row.access.some((consent) => products.includes(consent.product ?? ""))),
  );
  return readListPage({
    query: input.query,
    sortable: ["name", "authorizedAt", "lastUsedAt"],
    defaultSort: [{ field: "authorizedAt", direction: "ascending" }],
    timestampFields: ["authorizedAt", "lastUsedAt"],
    readRows: async (request) =>
      pageRowsInMemory({ rows: matching, request, valueOf: authorizedApplicationSortValueOf }),
    valueOf: authorizedApplicationSortValueOf,
  });
}
