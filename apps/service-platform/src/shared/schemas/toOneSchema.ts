import { z } from "zod";
import { resourceIdentifierSchema } from "./resourceIdentifierSchema.ts";

/**
 * The OpenAPI component `ToOne`.
 */
export const toOneSchema = z.object({
  data: resourceIdentifierSchema.nullable().optional(),
});
