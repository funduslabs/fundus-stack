import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { toOneSchema } from "../../../schemas/toOneSchema.ts";
import { secretsAttributesSchema } from "./secretsAttributesSchema.ts";

/** The OpenAPI component `Secrets`. */
export const secretsSchema = z.object({
  type: z.literal("secrets"),
  id: idSchema,
  attributes: secretsAttributesSchema,
  relationships: z.object({ folder: toOneSchema.optional(), updatedBy: toOneSchema.optional() }).optional(),
  links: z.object({ self: z.string().optional() }).optional(),
});
