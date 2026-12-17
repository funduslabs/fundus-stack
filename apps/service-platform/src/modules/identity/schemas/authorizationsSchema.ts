import { z } from "zod";
import { authorizationsAttributesSchema } from "./authorizationsAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `Authorizations`.
 */
export const authorizationsSchema = z.object({
  type: z.literal("authorizations"),
  id: idSchema,
  attributes: authorizationsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `applications`.
       */
      application: toOneSchema.optional(),
    })
    .optional(),
});
