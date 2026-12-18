import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";

/** Props of a part of the page of one customer service. */
export interface ICustomerServiceProps {
  /** The service as last read, with its `etag`. */
  readonly service: IVersionedCustomerService;
}
