import type { z } from "zod";
import type { ChangeTenantProductInput } from "./ChangeTenantProductInput.ts";
import type { tenantProductPathSchema } from "../schemas/tenantProductPathSchema.ts";
import type { tenantProductsUpdateDocumentSchema } from "../schemas/tenantProductsUpdateDocumentSchema.ts";
import type { updateTenantProductHeadersSchema } from "../schemas/updateTenantProductHeadersSchema.ts";

/**
 * What `updateTenantProductHandler` reads from the request.
 */
export interface UpdateTenantProductRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof tenantProductPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateTenantProductHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof tenantProductsUpdateDocumentSchema>;
  /** tenancy's `assertTenantChangeable`, passed in by the route. */
  readonly assertChangeable: ChangeTenantProductInput["assertChangeable"];
  /** tenancy's `assertTenantActive`, passed in by the route. */
  readonly assertDeletable: ChangeTenantProductInput["assertDeletable"];
}
