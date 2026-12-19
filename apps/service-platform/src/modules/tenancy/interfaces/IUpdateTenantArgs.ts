import type { ITenantsUpdateDocument } from "./ITenantsUpdateDocument.ts";

/**
 * What `PATCH /tenants/{id}` asks for.
 */
export interface IUpdateTenantArgs {
  /** Id of the tenant in the path. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: ITenantsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
