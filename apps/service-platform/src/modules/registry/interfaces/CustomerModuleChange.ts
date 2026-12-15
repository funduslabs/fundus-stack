import type { CustomerModule } from "./CustomerModule.ts";

/**
 * How a change of a customer module ended inside its transaction: done, or
 * the module is missing or not visible (`404`, thrown after it).
 */
export type CustomerModuleChange =
  | { readonly kind: "done"; readonly customerModule: CustomerModule }
  | { readonly kind: "not_found" };
