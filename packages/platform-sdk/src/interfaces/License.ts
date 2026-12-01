import type { components } from "../openapi/v1.ts";

/** The license of a product in the organisation (`licenses`, ADR G-0012 §12): its id and attributes. */
export type License = { readonly id: string } & Readonly<components["schemas"]["LicensesAttributes"]>;
