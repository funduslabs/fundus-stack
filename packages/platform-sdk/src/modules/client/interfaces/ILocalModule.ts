import type { components } from "../../../generated/v1.ts";

/** A local module of the signed-in user (`local-modules`). */
export type ILocalModule = { readonly id: string } & Readonly<
  components["schemas"]["LocalModulesAttributes"]
>;
