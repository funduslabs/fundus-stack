import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { customerServiceSlugSchema } from "./customerServiceSlugSchema.ts";

/**
 * The OpenAPI component `CustomerServicesAttributes`.
 */
export const customerServicesAttributesSchema = z.object({
  slug: customerServiceSlugSchema.optional(),
  name: z.string().min(1).max(100).optional(),
  url: z.url().max(2048).optional(),
  certificateAuthority: z.string().min(1).max(65536).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
