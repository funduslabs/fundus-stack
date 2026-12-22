import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ISecretsOperations } from "../../../interfaces/ISecretsOperations.ts";
/** A product of a tenant whose data is to be deleted for good. */
export interface IDeleteConfirmedProductDataArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Slug of the product. */
  readonly product: string;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: IAccessOperations;
  /** The writes of the secret store, passed in by the plugin. */
  readonly secrets: ISecretsOperations;
}
