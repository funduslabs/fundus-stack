import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { secretSourcesAttributesSchema } from "./secretSourcesAttributesSchema.ts";

/** The OpenAPI component `SecretSources`. */
export const secretSourcesSchema = z.object({
  type: z.literal("secret-sources"),
  id: idSchema,
  attributes: secretSourcesAttributesSchema,
  links: z.object({ self: z.string().optional() }).optional(),
});
