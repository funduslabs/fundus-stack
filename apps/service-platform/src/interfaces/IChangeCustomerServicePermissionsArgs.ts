import type { ITransaction } from "./ITransaction.ts";

/** The permissions a new manifest of a customer service declares and those it no longer declares. */
export interface IChangeCustomerServicePermissionsArgs extends ITransaction {
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
  /** The names (after the slug) the manifest declares. */
  readonly declared: readonly string[];
  /** The names the manifest before declared and this one no longer does. */
  readonly dropped: readonly string[];
}
