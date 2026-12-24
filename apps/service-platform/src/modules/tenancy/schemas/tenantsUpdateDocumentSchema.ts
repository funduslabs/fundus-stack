import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `TenantsUpdateDocument`.
 */
export const tenantsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tenants"),
    id: idSchema,
    attributes: z.object({
      name: z.string().min(1).max(120).optional(),
      /**
       * Changed by operators only. `active` and `suspended`: reactivate and suspend. `deletion_due` marks the tenant for deletion (from `active` or `suspended`); `suspended` cancels the deletion; `being_deleted` starts the final deletion, which cannot be undone (from `deletion_due`, 30 days after the mark, else 409).
       */
      status: z.enum(["active", "suspended", "deletion_due", "being_deleted"]).optional(),
      /**
       * Set when the tenant is created. Another value than the current one is 409, in both directions.
       */
      isDemo: z.boolean().optional(),
      /**
       * Moves the end of a demo to another date in the future; 409 for a tenant that is no demo.
       */
      expiresAt: timestampSchema.optional(),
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
