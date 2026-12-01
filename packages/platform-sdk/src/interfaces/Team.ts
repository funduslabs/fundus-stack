import type { components } from "../openapi/v1.ts";

/** A team of the organisation (`teams`): its id and attributes. */
export type Team = { readonly id: string } & Readonly<components["schemas"]["TeamsAttributes"]>;
