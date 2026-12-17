import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
/** A product of a tenant whose data is to be deleted for good. */
export interface DeleteConfirmedProductDataInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Slug of the product. */
  readonly product: string;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: AccessOperations;
}
