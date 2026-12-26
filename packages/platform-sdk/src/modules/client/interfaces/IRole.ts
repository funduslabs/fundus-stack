import type { components } from "../../../generated/v1.ts";

/** A role of the organisation (`roles`): its id and attributes. */
export type IRole = { readonly id: string } & Readonly<components["schemas"]["RolesAttributes"]>;
