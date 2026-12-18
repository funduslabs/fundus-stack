import type { IResult } from "@fundusstack/core";
import { type IListPage, pageRowsInMemory, readListPage, type IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListModulesQuery } from "../interfaces/ListModulesQuery.ts";
import type { PositionedModule } from "../interfaces/PositionedModule.ts";
import { moduleSortValueOf } from "./moduleSortValueOf.ts";
import { modulesOfTenant } from "./modulesOfTenant.ts";

/**
 * Lists the modules of the tenant's user interface in one ordered list
 * (`modulesOfTenant`): those of the installation that are enabled for the
 * tenant, then the active customer modules in the order of registration.
 * The default order and `sort=position` are this order. Needs
 * `platform.view_directory` (else `403`).
 *
 * @param context - The request context.
 * @param query - The sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listModules(
  context: RequestContext,
  query: ListModulesQuery,
): Promise<IResult<IListPage<PositionedModule>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const modules = await modulesOfTenant(context, { tenantId: tenant.value.id });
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
