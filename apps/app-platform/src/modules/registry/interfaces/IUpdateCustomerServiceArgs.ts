import type { IUpdateCustomerServiceArgs as ICustomerServiceChanges } from "@fundusstack/platform-sdk";

/** A change of one customer service, with the `etag` it was read with. */
export interface IUpdateCustomerServiceArgs {
  /** The id of the service. */
  readonly id: string;
  /** The changes and the `etag`. */
  readonly changes: ICustomerServiceChanges;
}
