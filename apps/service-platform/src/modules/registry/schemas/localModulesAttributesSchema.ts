import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { localModuleSlugSchema } from "./localModuleSlugSchema.ts";

/**
 * The OpenAPI component `LocalModulesAttributes`.
 */
export const localModulesAttributesSchema = z.object({
  slug: localModuleSlugSchema.optional(),
  url: z.url().max(2048).optional(),
  enabled: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
