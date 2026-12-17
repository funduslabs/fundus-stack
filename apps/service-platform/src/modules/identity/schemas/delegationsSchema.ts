import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { delegationsAttributesSchema } from "./delegationsAttributesSchema.ts";

/**
 * The OpenAPI component `Delegations`.
 */
export const delegationsSchema = z.object({
  type: z.literal("delegations"),
  id: idSchema,
  attributes: delegationsAttributesSchema,
});
