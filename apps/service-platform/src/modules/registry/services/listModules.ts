import { pageRowsInMemory } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListModulesQuery } from "../interfaces/ListModulesQuery.ts";
import type { PositionedModule } from "../interfaces/PositionedModule.ts";
import { moduleSortValueOf } from "../mappers/moduleSortValueOf.ts";
import { modulesOfTenant } from "./modulesOfTenant.ts";

/**
 * Lists the modules of the tenant's user interface in one ordered list
 * (`modulesOfTenant`): those of the installation that are enabled for the
 * tenant, then the active customer modules in the order of registration.
 * The default order and `sort=position` are this order. Needs
 * `platform.view_directory` (else `403`).
 */
export async function listModules(
  context: RequestContext,
  query: ListModulesQuery,
): Promise<ListPage<PositionedModule>> {
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  const modules = await modulesOfTenant(context, { tenantId: requestTenantOf(context).id });
  const rows = modules.map((module, position): PositionedModule => ({ module, position }));
  return readListPage({
    query,
    sortable: ["position"],
    defaultSort: [{ field: "position", direction: "ascending" }],
    timestampFields: [],
    readRows: async (request) => pageRowsInMemory({ rows, request, valueOf: moduleSortValueOf }),
    valueOf: moduleSortValueOf,
  });
}
