import type { components } from "../openapi/v1.ts";

/** A role of the organisation (`roles`): its id and attributes. */
export type Role = { readonly id: string } & Readonly<components["schemas"]["RolesAttributes"]>;
