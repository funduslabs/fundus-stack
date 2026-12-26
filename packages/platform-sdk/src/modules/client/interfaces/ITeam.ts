import type { components } from "../../../generated/v1.ts";

/** A team of the organisation (`teams`): its id and attributes. */
export type ITeam = { readonly id: string } & Readonly<components["schemas"]["TeamsAttributes"]>;
