import { z } from "zod";

/**
 * The OpenAPI component `ListLinks`.
 */
export const listLinksSchema = z.object({
  self: z.string().optional(),
  prev: z.string().nullable().optional(),
  next: z.string().nullable().optional(),
});
