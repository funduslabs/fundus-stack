import type { IListOperations, ISortedListSelection } from "@fundusstack/api-client";
import type { Module } from "./Module.ts";

/**
 * The modules the host loads for the organisation, `/organization/modules`,
 * in one fixed order: the enabled modules of the installation in the order of
 * its configuration, then the active customer modules in the order of their
 * registration. Where an extension point takes one plugin, the first module
 * wins. Needs `platform.view_directory`.
 */
export type ModulesResource = IListOperations<ISortedListSelection<object>, Module>;
