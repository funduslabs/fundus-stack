import { z } from "zod";
import { hostAddressSchema } from "../../../schemas/hostAddressSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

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
       * The full address of the tenant, `host` or `host:port`; unique in the installation. Without it the address is `<slug>.<baseDomain>`, which needs `platform.baseDomain`; for a demo it is `<slug>.<demos.baseDomain>` when `platform.demos.baseDomain` is configured, and no other address is accepted then.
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
      /**
       * Creates a demo: a tenant with an end date. Needs `expiresAt`; cannot be changed afterwards. `false` when absent.
       */
      isDemo: z.boolean().optional(),
      /**
       * When the demo ends, in the future. Only with `isDemo: true`.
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
