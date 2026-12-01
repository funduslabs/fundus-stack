import { z } from "zod";
import { permissionIdSchema } from "../../../shared/schemas/permissionIdSchema.ts";
import { permissionsAttributesSchema } from "./permissionsAttributesSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `Permissions`.
 */
export const permissionsSchema = z.object({
  type: z.literal("permissions"),
  id: permissionIdSchema,
  attributes: permissionsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `products`; null for platform permissions.
       */
      product: toOneSchema.optional(),
      /**
       * Links to `users`, `teams`, `service-accounts` holding it directly; read-only, only `links.related`.
       *
       * Read-only: set by the server, ignored in requests.
       */
      assignees: toManySchema.optional(),
    })
    .optional(),
});
