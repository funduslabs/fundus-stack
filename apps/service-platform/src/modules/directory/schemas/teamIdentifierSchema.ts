import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `TeamIdentifier`.
 */
export const teamIdentifierSchema = z.object({
  type: z.literal("teams"),
  id: idSchema,
});
