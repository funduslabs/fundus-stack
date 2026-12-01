import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { teamsAttributesSchema } from "./teamsAttributesSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `Teams`.
 */
export const teamsSchema = z.object({
  type: z.literal("teams"),
  id: idSchema,
  attributes: teamsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `users`, `service-accounts`.
       */
      members: toManySchema.optional(),
      /**
       * Links to `teams`; null for a top-level team.
       */
      parent: toOneSchema.optional(),
      /**
       * Links to `teams`; read-only, set `parent` on the subteam.
       *
       * Read-only: set by the server, ignored in requests.
       */
      subteams: toManySchema.optional(),
      /**
       * Links to `roles` assigned directly; manage with `relationships/roles`.
       */
      roles: toManySchema.optional(),
      /**
       * Links to `permissions` given directly; manage with `relationships/permissions`.
       */
      permissions: toManySchema.optional(),
    })
    .optional(),
});
