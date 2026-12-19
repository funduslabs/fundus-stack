import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";

/**
 * What the worker of the deletion of a product's data needs.
 */
export interface IStartDataDeletionWorkerArgs {
  /** The writes of access, passed in by the plugin. */
  readonly access: IAccessOperations;
}
