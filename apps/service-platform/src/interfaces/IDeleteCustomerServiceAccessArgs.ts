import type { ITransaction } from "./ITransaction.ts";

/** The customer service whose permissions and relationships its tenant loses with its registration. */
export interface IDeleteCustomerServiceAccessArgs extends ITransaction {
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
}
