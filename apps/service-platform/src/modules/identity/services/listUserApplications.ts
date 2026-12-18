import { pageRowsInMemory, parseFilters } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { ListUserApplicationsInput } from "../interfaces/ListUserApplicationsInput.ts";
import { authorizedApplicationSortValueOf } from "./authorizedApplicationSortValueOf.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the applications a user has authorised, filtered by application
 * and product, sorted and paged; by default in the order of the first
 * consent. Needs `user#view_credentials`, which the user and admins with
 * `platform.manage_users` have (`403`); an unknown user is `404`. `include`
 * is validated and not yet answered.
 */
export async function listUserApplications(
  context: RequestContext,
  input: ListUserApplicationsInput,
): Promise<ListPage<AuthorizedApplication>> {
  parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" }),
  );
  const filters = parseFilters(input.query);
  const applications = filters["application"] ?? [];
  const products = filters["product"] ?? [];
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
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
