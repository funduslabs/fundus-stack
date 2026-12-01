import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `UsersUpdateDocument`.
 */
export const usersUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("users"),
    id: idSchema,
    attributes: z.object({
      displayName: z.string().min(1).max(120).optional(),
      locale: z.enum(["en", "de"]).optional(),
      /**
       * `invited` users exist only as invitations.
       */
      status: z.enum(["active", "deactivated"]).optional(),
      /**
       * May sign in with an email code even where SSO is enforced; always needs MFA.
       */
      breakGlass: z.boolean().optional(),
      /**
       * Locked while `managedBy` is set (409 `managed_externally`).
       */
      externalId: z.string().max(255).nullable().optional(),
      /**
       * Only `null`: releases the user from its connector.
       */
      managedBy: z.null().optional(),
    }),
  }),
});
