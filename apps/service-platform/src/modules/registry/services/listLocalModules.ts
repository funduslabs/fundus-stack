import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListLocalModulesQuery } from "../interfaces/IListLocalModulesQuery.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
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
  context: IRequestContext,
  query: IListLocalModulesQuery,
): Promise<IResult<IListPage<ILocalModule>, IRequestError>> {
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
