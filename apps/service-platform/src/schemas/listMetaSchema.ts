import { z } from "zod";

/**
 * The OpenAPI component `ListMeta`.
 */
export const listMetaSchema = z.object({
  page: z
    .object({
      isRangeTruncated: z.boolean().optional(),
    })
    .optional(),
});
