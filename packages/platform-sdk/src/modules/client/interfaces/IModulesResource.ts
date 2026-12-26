import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IModule } from "./IModule.ts";

/**
 * The modules the host loads for the organisation, `/organization/modules`,
 * in one fixed order: the enabled modules of the installation in the order of
 * its configuration, then the active customer modules in the order of their
 * registration. Where an extension point takes one plugin, the first module
 * wins. Needs `platform.view_directory`.
 */
export interface IModulesResource extends IListOperations<ISortedListSelection<object>, IModule> {}
