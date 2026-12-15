import { z } from "zod";
import { timestampSchema } from "./timestampSchema.ts";

/**
 * The operator's view of an organization, as a tenant.
 *
 * The OpenAPI component `TenantsAttributes`.
 */
export const tenantsAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  /**
   * Short name of the tenant, a DNS label; unique in the installation.
   */
  slug: z.string().regex(new RegExp("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", "u")).optional(),
  /**
   * The full address of the tenant, `host` or `host:port`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  host: z.string().optional(),
  /**
   * `setting_up` until the roles and the relationships of the tenant exist, then `active`; operators suspend and reactivate it.
   */
  status: z.enum(["setting_up", "active", "suspended"]).optional(),
  /**
   * Operators, on create: receives the owner invitation.
   *
   * Write-only: accepted in requests, never returned.
   */
  ownerEmail: z.email().optional(),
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
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
