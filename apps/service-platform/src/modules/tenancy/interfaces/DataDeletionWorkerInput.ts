import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";

/**
 * What the worker of the deletion of a product's data needs.
 */
export interface DataDeletionWorkerInput {
  /** The writes of access, passed in by the plugin. */
  readonly access: AccessOperations;
}
