import { z } from "zod";

/**
 * The OpenAPI component `ListMeta`.
 */
export const listMetaSchema = z.object({
  page: z
    .object({
      isRangeTruncated: z.boolean().optional(),
      total: z.number().int().nonnegative().optional(),
    })
    .optional(),
});
