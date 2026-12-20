import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `TenantProductDeletionsAttributes`.
 */
export const tenantProductDeletionsAttributesSchema = z.object({
  /**
   * The tenant.
   */
  tenantId: idSchema,
  /**
   * The name of the tenant.
   */
  tenantName: z.string(),
  /**
   * The slug of the tenant.
   */
  tenantSlug: z.string(),
  /**
   * The slug of the product.
   */
  product: z.string(),
  /**
   * The English name of the product; its slug until its manifest was read.
   */
  productName: z.string(),
  /**
   * `kept`, or `being_deleted` once an operator started the final deletion.
   */
  dataStatus: z.enum(["kept", "being_deleted"]),
  /**
   * When the product was disabled.
   */
  disabledAt: timestampSchema,
  /**
   * The earliest time the final deletion of the data can start.
   */
  finalDeletionAllowedAt: timestampSchema,
  /**
   * While `being_deleted`: the services that have not confirmed that they deleted the data.
   */
  unconfirmedServices: z.array(z.string()).optional(),
});
