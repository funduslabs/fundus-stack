import { z } from "zod";
import { roleLinkageDocumentSchema } from "./roleLinkageDocumentSchema.ts";
import { teamIdentifierSchema } from "./teamIdentifierSchema.ts";

/**
 * The OpenAPI component `InvitationsCreateDocument`.
 */
export const invitationsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("invitations"),
    attributes: z.object({
      email: z.email(),
      status: z.enum(["pending", "accepted", "expired", "revoked"]).optional(),
    }),
    relationships: z
      .object({
        /**
         * Roles assigned when the invitation is accepted (`meta.shouldIncludeSubteams` is 422 here).
         */
        roles: roleLinkageDocumentSchema.optional(),
        /**
         * Teams the user joins when the invitation is accepted.
         */
        teams: z
          .object({
            data: z.array(teamIdentifierSchema),
          })
          .optional(),
      })
      .optional(),
  }),
});
