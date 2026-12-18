import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListLocalModulesQuery } from "../interfaces/ListLocalModulesQuery.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import { localModuleSortValueOf } from "./localModuleSortValueOf.ts";
import { listLocalModuleRows } from "../repositories/listLocalModuleRows.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the local modules of the signed-in user, never those of another
 * user, sorted and paged; by default by slug. Needs
 * `platform.develop_modules` (else `403`).
 */
export async function listLocalModules(
  context: RequestContext,
  query: ListLocalModulesQuery,
): Promise<ListPage<LocalModule>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.develop_modules" }));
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
