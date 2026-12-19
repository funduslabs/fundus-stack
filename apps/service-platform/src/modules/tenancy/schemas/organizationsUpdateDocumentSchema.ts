import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `OrganizationsUpdateDocument`.
 */
export const organizationsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("organizations"),
    id: idSchema,
    attributes: z.strictObject({
      name: z.string().min(1).max(120).optional(),
      defaultLocale: z.enum(["en", "de"]).optional(),
      settings: z
        .object({
          serviceAccounts: z
            .object({
              /**
               * @default "suspend"
               */
              onOwnerDeactivated: z.enum(["suspend", "keep"]).optional(),
            })
            .optional(),
          security: z
            .object({
              /**
               * Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.
               *
               * @default false
               */
              isMfaRequired: z.boolean().optional(),
              /**
               * Users sign in with an identity provider of the organization; only break-glass users get an email code. Needs an active identity provider and an active break-glass user (409).
               *
               * @default false
               */
              isSsoEnforced: z.boolean().optional(),
              /**
               * A first single sign-on of an address without a user creates the user; off, users are invited first.
               *
               * @default false
               */
              isJustInTimeProvisioningEnabled: z.boolean().optional(),
            })
            .optional(),
        })
        .optional(),
    }),
  }),
});
