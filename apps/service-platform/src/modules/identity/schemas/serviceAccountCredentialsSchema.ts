import { z } from "zod";
import { serviceAccountCredentialsAttributesSchema } from "./serviceAccountCredentialsAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `ServiceAccountCredentials`.
 */
export const serviceAccountCredentialsSchema = z.object({
  type: z.literal("service-account-credentials"),
  id: idSchema,
  attributes: serviceAccountCredentialsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `service-accounts`; its id is the `client_id`.
       */
      serviceAccount: toOneSchema.optional(),
    })
    .optional(),
});
