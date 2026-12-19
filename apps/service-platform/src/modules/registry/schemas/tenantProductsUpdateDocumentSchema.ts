import { z } from "zod";

/**
 * The OpenAPI component `TenantProductsUpdateDocument`.
 */
export const tenantProductsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("products"),
    /**
     * The product slug.
     */
    id: z.string(),
    attributes: z.object({
      /**
       * `true` enables the product for the tenant, `false` disables it: nobody in the tenant can use it from then on, and its data and permissions are kept for at least 30 days.
       */
      isEnabled: z.boolean().optional(),
      /**
       * `being_deleted` starts the final deletion of a disabled product's data, which cannot be undone (30 days after it was disabled, else 409). `kept` changes nothing and is 409 once the deletion started.
       */
      dataStatus: z.enum(["kept", "being_deleted"]).optional(),
    }),
  }),
});
