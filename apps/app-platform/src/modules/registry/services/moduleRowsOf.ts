import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import type { IListedModule } from "../interfaces/IListedModule.ts";
import type { IModuleRow } from "../interfaces/IModuleRow.ts";
import { MODULE_ROW_STATES } from "../constants/MODULE_ROW_STATES.ts";

/**
 * The rows of the administration of modules: every module of the module
 * list in registration order, as far as this page got with it, then every
 * customer module the list does not hold (switched off, or registered after
 * this page loaded).
 *
 * @param listed The modules of `GET /organization/modules`, in their order.
 * @param customerModules Every customer module of the organization.
 * @param states How far the host got with each module it loaded.
 * @returns The rows.
 */
export function moduleRowsOf(
  listed: readonly IListedModule[],
  customerModules: readonly ICustomerModule[],
  states: readonly IHostModuleState[],
): IModuleRow[] {
  const bySlug = new Map(customerModules.map((module) => [module.slug, module]));
  const rows = listed.map((module): IModuleRow => {
    const loaded = states.find((state) => state.module.slug === module.slug);
    const customerModule = bySlug.get(module.slug);
    const version = loaded?.platform?.module.version;
    return {
      ...module,
      ...(customerModule === undefined ? {} : { customerModule }),
      ...(version === undefined ? {} : { version }),
      state: loaded === undefined ? "nextLoad" : MODULE_ROW_STATES[loaded.status],
      ...(loaded?.reason === undefined ? {} : { reason: loaded.reason }),
    };
  });
  const unlisted = customerModules
    .filter((module) => !listed.some(({ slug }) => slug === module.slug))
    .map((customerModule): IModuleRow => ({
      slug: customerModule.slug ?? customerModule.id,
      name: customerModule.name ?? customerModule.slug ?? customerModule.id,
      source: "tenant",
      customerModule,
      state: customerModule.status === "disabled" ? "off" : "nextLoad",
    }));
  return [...rows, ...unlisted];
}
