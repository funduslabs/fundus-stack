import type { IUpdateCustomerModuleArgs } from "@fundusstack/platform-sdk";

/** What `useUpdateCustomerModule` sends. */
export interface IUpdateCustomerModuleMutationArgs {
  /** The id of the module. */
  readonly id: string;
  /** The changes, with the `etag` the module was read with. */
  readonly changes: IUpdateCustomerModuleArgs;
}
