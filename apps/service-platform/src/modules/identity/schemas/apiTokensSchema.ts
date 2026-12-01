import { z } from "zod";
import { apiTokensAttributesSchema } from "./apiTokensAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `ApiTokens`.
 */
export const apiTokensSchema = z.object({
  type: z.literal("api-tokens"),
  id: idSchema,
  attributes: apiTokensAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `service-accounts`.
       */
      serviceAccount: toOneSchema.optional(),
    })
    .optional(),
});
