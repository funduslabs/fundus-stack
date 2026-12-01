import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { invitationsAttributesSchema } from "./invitationsAttributesSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `Invitations`.
 */
export const invitationsSchema = z.object({
  type: z.literal("invitations"),
  id: idSchema,
  attributes: invitationsAttributesSchema,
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
      invitedBy: toOneSchema.optional(),
      /**
       * Links to `users`.
       */
      user: toOneSchema.optional(),
      /**
       * Links to `roles` the user is assigned on acceptance.
       */
      roles: toManySchema.optional(),
      /**
       * Links to `teams` the user joins on acceptance.
       */
      teams: toManySchema.optional(),
    })
    .optional(),
});
