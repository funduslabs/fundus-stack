import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";

/** Props of the parts of a customer module's page. */
export interface ICustomerModuleProps {
  /** The module as read, with its `etag`. */
  readonly module: IVersionedCustomerModule;
}
