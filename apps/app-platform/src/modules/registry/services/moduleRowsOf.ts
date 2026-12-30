import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import { MODULE_ROW_STATES } from "../constants/MODULE_ROW_STATES.ts";
import type { IModuleRow } from "../interfaces/IModuleRow.ts";
import { administeredModulesOf } from "./administeredModulesOf.ts";
import { customerModuleStateOf } from "./customerModuleStateOf.ts";
import { isCustomerModuleSlug } from "../../../services/isCustomerModuleSlug.ts";

/** The version of a module's configuration, once this page loaded it. */
function versionOf(loaded: IHostModuleState | undefined): Pick<IModuleRow, "version"> {
  const version = loaded?.platform?.module.version;
  return version === undefined ? {} : { version };
}

/**
 * The rows of the administration of modules, with how far this page got with
 * each: the modules of the installation, unless the products have a page of
 * their own, then every customer module.
 *
 * @param customerModules Every customer module of the organization, in registration order.
 * @param states How far the host got with each module it loaded, in registration order.
 * @returns The rows, in registration order.
 */
export function moduleRowsOf(
  customerModules: readonly ICustomerModule[],
  states: readonly IHostModuleState[],
): IModuleRow[] {
  const installed = administeredModulesOf(states)
    .filter(({ module }) => !isCustomerModuleSlug(module.slug))
    .map((loaded): IModuleRow => ({
      slug: loaded.module.slug,
      name: loaded.module.name,
      ...versionOf(loaded),
      state: MODULE_ROW_STATES[loaded.status],
    }));
  const own = customerModules.map((customerModule): IModuleRow => {
    const slug = customerModule.slug ?? customerModule.id;
    return {
      slug,
      name: customerModule.name ?? slug,
      customerModule,
      ...versionOf(states.find(({ module }) => module.slug === slug)),
      state: customerModuleStateOf(customerModule, states).state,
    };
  });
  return [...installed, ...own];
}
