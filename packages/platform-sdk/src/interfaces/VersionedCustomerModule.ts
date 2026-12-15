import type { CustomerModule } from "./CustomerModule.ts";

/** A customer module read on its own, with the `ETag` that changing or removing it needs. */
export type VersionedCustomerModule = CustomerModule & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
