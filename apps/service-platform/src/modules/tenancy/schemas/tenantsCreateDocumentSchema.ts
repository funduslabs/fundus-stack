import { z } from "zod";

/**
 * The OpenAPI component `TenantsCreateDocument`.
 */
export const tenantsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tenants"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      /**
       * Subdomain label of the tenant origin.
       */
      slug: z.string().regex(new RegExp("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", "u")),
      /**
       * Changed by operators only.
       */
      status: z.enum(["active", "suspended"]).optional(),
      /**
       * Operators, on create: receives the owner invitation.
       *
       * Write-only: accepted in requests, never returned.
       */
      ownerEmail: z.email(),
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
              mfaRequired: z.boolean().optional(),
            })
            .optional(),
        })
        .optional(),
    }),
  }),
});
