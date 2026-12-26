import type { components } from "../../../generated/v1.ts";

/** A user of the organisation (`users`): its id and attributes. */
export type IUser = { readonly id: string } & Readonly<components["schemas"]["UsersAttributes"]>;
