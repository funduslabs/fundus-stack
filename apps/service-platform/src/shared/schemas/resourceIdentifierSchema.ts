import { z } from "zod";

/**
 * The OpenAPI component `ResourceIdentifier`.
 */
export const resourceIdentifierSchema = z.object({
  type: z.string(),
  id: z.string(),
});
