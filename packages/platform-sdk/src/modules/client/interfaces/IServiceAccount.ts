import type { components } from "../../../generated/v1.ts";

/**
 * A service account of the organisation (`service-accounts`): its id, its
 * attributes and the id of the user who owns it.
 */
export type IServiceAccount = { readonly id: string } & Readonly<
  components["schemas"]["ServiceAccountsAttributes"]
> & {
    /** The id of the owning user (`relationships.owner`), when the platform says. */
    readonly ownerId?: string;
  };
