import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListLocalModulesQuery } from "../interfaces/ListLocalModulesQuery.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import { localModuleSortValueOf } from "../mappers/localModuleSortValueOf.ts";
import { listLocalModuleRows } from "../repositories/listLocalModuleRows.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";

/**
 * Lists the local modules of the signed-in user, never those of another
 * user, sorted and paged; by default by slug. Needs
 * `platform.develop_modules` (else `403`).
 */
export async function listLocalModules(
  context: RequestContext,
  query: ListLocalModulesQuery,
): Promise<ListPage<LocalModule>> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.develop_modules" });
  const userId = localModuleUserOf(context);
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
