import { z } from "zod";
import { hostAddressSchema } from "../../../shared/schemas/hostAddressSchema.ts";

/**
 * The OpenAPI component `TenantsCreateDocument`.
 */
export const tenantsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tenants"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      /**
       * Short name of the tenant, a DNS label; unique in the installation.
       */
      slug: z.string().regex(new RegExp("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", "u")),
      /**
       * The full address of the tenant, `host` or `host:port`; unique in the installation. Without it the address is `<slug>.<baseDomain>`, which needs `platform.baseDomain`.
       */
      host: hostAddressSchema.optional(),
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
