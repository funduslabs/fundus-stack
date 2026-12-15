import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { customerModuleSlugSchema } from "./customerModuleSlugSchema.ts";

/**
 * The OpenAPI component `CustomerModulesAttributes`.
 */
export const customerModulesAttributesSchema = z.object({
  slug: customerModuleSlugSchema.optional(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  url: z.url().max(2048).optional(),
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
