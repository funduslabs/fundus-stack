import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";

/**
 * What the manifest worker of the customer services needs.
 */
export interface IManifestWorkerArgs {
  /** The writes of access, passed in by the plugin. */
  readonly access: Pick<IAccessOperations, "changeCustomerServicePermissions">;
}
