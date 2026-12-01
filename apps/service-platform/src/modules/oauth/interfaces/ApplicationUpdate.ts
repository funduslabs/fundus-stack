import type { Application } from "./Application.ts";

/**
 * What the transaction of an application update came to.
 */
export type ApplicationUpdate =
  | { readonly kind: "not_found" }
  | { readonly kind: "done"; readonly application: Application };
