import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { personalAccessTokensAttributesSchema } from "./personalAccessTokensAttributesSchema.ts";

/**
 * The OpenAPI component `PersonalAccessTokens`.
 */
export const personalAccessTokensSchema = z.object({
  type: z.literal("personal-access-tokens"),
  id: idSchema,
  attributes: personalAccessTokensAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
