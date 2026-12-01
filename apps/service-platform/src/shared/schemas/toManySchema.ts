import { z } from "zod";
import { resourceIdentifierSchema } from "./resourceIdentifierSchema.ts";

/**
 * The OpenAPI component `ToMany`.
 */
export const toManySchema = z.object({
  data: z.array(resourceIdentifierSchema).optional(),
});
