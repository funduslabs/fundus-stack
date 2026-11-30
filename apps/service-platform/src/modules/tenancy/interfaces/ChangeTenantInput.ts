import type { TenantsUpdateDocument } from "../../../generated/interfaces/TenantsUpdateDocument.ts";

/**
 * What `PATCH /tenants/{id}` asks for.
 */
export interface ChangeTenantInput {
  /** Id of the tenant in the path, `ten_…`. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: TenantsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
