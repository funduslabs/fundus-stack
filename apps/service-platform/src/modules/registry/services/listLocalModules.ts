import type { IResult } from "@fundusstack/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListLocalModulesQuery } from "../interfaces/ListLocalModulesQuery.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import { localModuleSortValueOf } from "./localModuleSortValueOf.ts";
import { listLocalModuleRows } from "../repositories/listLocalModuleRows.ts";
import { localModuleOwnerOf } from "./localModuleOwnerOf.ts";

/**
 * Lists the local modules of the signed-in user, never those of another
 * user, sorted and paged; by default by slug. Needs
 * `platform.develop_modules` (else `403`).
 *
 * @param context - The request context.
 * @param query - The sort and page parameters.
 * @returns The page, or why the list was refused.
 */
export async function listLocalModules(
  context: RequestContext,
  query: ListLocalModulesQuery,
): Promise<IResult<IListPage<LocalModule>, IRequestError>> {
  const owner = await localModuleOwnerOf(context);
  if (!owner.isOk) return owner;
  const { tenantId, userId } = owner.value;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["slug", "createdAt"],
        defaultSort: [{ field: "slug", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listLocalModuleRows(transaction, { userId, ...request }),
        valueOf: localModuleSortValueOf,
      }),
  });
}
