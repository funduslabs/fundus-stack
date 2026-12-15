import type { CustomerService } from "./CustomerService.ts";

/** A customer service read on its own, with the `ETag` that changing or removing it needs. */
export type VersionedCustomerService = CustomerService & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
