import type { components } from "../../../generated/v1.ts";

/** A module of the user interface in the module list (`modules`); its `id` is the slug. */
export type IModule = { readonly id: string } & Readonly<components["schemas"]["ModulesAttributes"]>;
