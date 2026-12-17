import type { TransactionInput } from "./TransactionInput.ts";

/** The customer service whose permissions and relationships its tenant loses with its registration. */
export interface CustomerServiceAccessInput extends TransactionInput {
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
}
