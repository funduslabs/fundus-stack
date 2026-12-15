import type { components } from "../openapi/v1.ts";

/** A local module of the signed-in user (`local-modules`). */
export type LocalModule = { readonly id: string } & Readonly<components["schemas"]["LocalModulesAttributes"]>;
