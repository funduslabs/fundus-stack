import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { tenantProductDeletionsAttributesSchema } from "./tenantProductDeletionsAttributesSchema.ts";

/**
 * The OpenAPI component `TenantProductDeletionsListDocument`, with `TenantProductDeletions` as its items.
 */
export const tenantProductDeletionsListDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("tenant-product-deletions"),
      id: idSchema,
      attributes: tenantProductDeletionsAttributesSchema,
      links: z.object({ self: z.string().optional() }).optional(),
    }),
  ),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
