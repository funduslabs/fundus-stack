import { z } from "zod";
import { roleLinkageDocumentSchema } from "./roleLinkageDocumentSchema.ts";
import { teamIdentifierSchema } from "./teamIdentifierSchema.ts";
import { userCreateMetaSchema } from "./userCreateMetaSchema.ts";

/**
 * The OpenAPI component `UsersCreateDocument`.
 */
export const usersCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("users"),
    attributes: z.object({
      email: z.email(),
      displayName: z.string().min(1).max(120),
      locale: z.enum(["en", "de"]).optional(),
      /**
       * `invited` users exist only as invitations.
       */
      status: z.enum(["active", "deactivated"]).optional(),
      /**
       * May sign in with an email code even where SSO is enforced; always needs MFA.
       */
      isBreakGlass: z.boolean().optional(),
      externalId: z.string().max(255).nullable().optional(),
    }),
    relationships: z
      .object({
        /**
         * Roles assigned directly, in the same request (`meta.shouldIncludeSubteams` is 422 here).
         */
        roles: roleLinkageDocumentSchema.optional(),
        /**
         * Teams the user joins, in the same request.
         */
        teams: z
          .object({
            data: z.array(teamIdentifierSchema),
          })
          .optional(),
      })
      .optional(),
  }),
  meta: userCreateMetaSchema.optional(),
});
