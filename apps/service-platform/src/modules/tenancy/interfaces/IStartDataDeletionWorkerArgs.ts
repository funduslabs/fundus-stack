import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ISecretsOperations } from "../../../interfaces/ISecretsOperations.ts";

/**
 * What the worker of the deletion of a product's data needs.
 */
export interface IStartDataDeletionWorkerArgs {
  /** The writes of access, passed in by the plugin. */
  readonly access: IAccessOperations;
  /** The writes of the secret store, passed in by the plugin. */
  readonly secrets: ISecretsOperations;
}
