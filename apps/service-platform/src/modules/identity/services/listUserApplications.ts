import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  pageRowsInMemory,
  parseFilters,
  parseInclude,
  readListPage,
  type IListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import type { IListUserApplicationsArgs } from "../interfaces/IListUserApplicationsArgs.ts";
import { authorizedApplicationSortValueOf } from "./authorizedApplicationSortValueOf.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";

/**
 * Lists the applications a user has authorised, filtered by application
 * and product, sorted and paged; by default in the order of the first
 * consent. Needs `user#view_credentials`, which the user and admins with
 * `platform.manage_users` have (`403`); an unknown user is `404`. `include`
 * is validated and not yet answered.
 *
 * @param context - The context of the request.
 * @param input - The user and the query of the page.
 * @returns The page, or why it cannot be listed.
 */
export async function listUserApplications(
  context: IRequestContext,
  input: IListUserApplicationsArgs,
): Promise<IResult<IListPage<IAuthorizedApplication>, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  if (!include.isOk) return include;
  const user = await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  if (!user.isOk) return user;
  const filters = parseFilters(input.query);
  const applications = filters["application"] ?? [];
  const products = filters["product"] ?? [];
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
  if (!rows.isOk) return rows;
  const matching = rows.value.filter(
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
