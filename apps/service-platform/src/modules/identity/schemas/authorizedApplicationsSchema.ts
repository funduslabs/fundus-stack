import { z } from "zod";
import { authorizedApplicationsAttributesSchema } from "./authorizedApplicationsAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `AuthorizedApplications`.
 */
export const authorizedApplicationsSchema = z.object({
  type: z.literal("authorized-applications"),
  id: idSchema,
  attributes: authorizedApplicationsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `users`.
       */
      user: toOneSchema.optional(),
      /**
       * Links to `applications`.
       */
      application: toOneSchema.optional(),
      /**
       * Links to `products`.
       */
      products: toManySchema.optional(),
    })
    .optional(),
});
