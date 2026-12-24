import type { IDemoOperations } from "./IDemoOperations.ts";
import type { IDemoTenantsUpdateDocument } from "./IDemoTenantsUpdateDocument.ts";

/**
 * What `PATCH /demo-tenants/{id}` asks for.
 */
export interface IUpdateDemoTenantArgs {
  /** Id of the demo in the path. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: IDemoTenantsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
