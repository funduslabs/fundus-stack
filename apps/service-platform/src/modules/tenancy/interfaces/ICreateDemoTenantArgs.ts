import type { IDemoOperations } from "./IDemoOperations.ts";
import type { IDemoTenantsCreateDocument } from "./IDemoTenantsCreateDocument.ts";

/**
 * What `POST /demo-tenants` asks for.
 */
export interface ICreateDemoTenantArgs {
  /** The validated request document. */
  readonly document: IDemoTenantsCreateDocument;
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
