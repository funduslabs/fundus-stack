import { z } from "zod";
import { roleIdentifierSchema } from "./roleIdentifierSchema.ts";

/**
 * The OpenAPI component `RoleLinkageDocument`.
 */
export const roleLinkageDocumentSchema = z.object({
  data: z.array(roleIdentifierSchema),
});
