import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { rolesAttributesSchema } from "./rolesAttributesSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";

/**
 * The OpenAPI component `Roles`.
 */
export const rolesSchema = z.object({
  type: z.literal("roles"),
  id: idSchema,
  attributes: rolesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `permissions`.
       */
      permissions: toManySchema.optional(),
      /**
       * Links to `users`, `teams`, `service-accounts`; read-only, only `links.related`.
       *
       * Read-only: set by the server, ignored in requests.
       */
      assignees: toManySchema.optional(),
    })
    .optional(),
});
