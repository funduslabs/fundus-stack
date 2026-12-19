import type { z } from "zod";
import type { IUpdateTenantProductArgs } from "./IUpdateTenantProductArgs.ts";
import type { tenantProductPathSchema } from "../schemas/tenantProductPathSchema.ts";
import type { tenantProductsUpdateDocumentSchema } from "../schemas/tenantProductsUpdateDocumentSchema.ts";
import type { updateTenantProductHeadersSchema } from "../schemas/updateTenantProductHeadersSchema.ts";

/**
 * What `updateTenantProductHandler` reads from the request.
 */
export interface IUpdateTenantProductRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof tenantProductPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateTenantProductHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof tenantProductsUpdateDocumentSchema>;
  /** tenancy's `assertTenantChangeable`, passed in by the route. */
  readonly assertChangeable: IUpdateTenantProductArgs["assertChangeable"];
  /** tenancy's `assertTenantActive`, passed in by the route. */
  readonly assertDeletable: IUpdateTenantProductArgs["assertDeletable"];
}
