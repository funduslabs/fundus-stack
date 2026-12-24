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
   * `setting_up` until the roles and the relationships of the tenant exist, then `active`; operators suspend and reactivate it. `deletion_due`: marked for deletion, shut like a suspended one, until an operator cancels or starts the final deletion. `being_deleted`: the platform waits for every service to confirm and then deletes it; nothing can be changed any more.
   */
  status: z.enum(["setting_up", "active", "suspended", "deletion_due", "being_deleted"]).optional(),
  /**
   * When the tenant was marked for deletion; absent unless it is `deletion_due` or `being_deleted`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  markedForDeletionAt: timestampSchema.optional(),
  /**
   * From when on the final deletion can be started, 30 days after the tenant was marked.
   *
   * Read-only: set by the server, ignored in requests.
   */
  finalDeletionAllowedAt: timestampSchema.optional(),
  /**
   * While the tenant is `being_deleted`: the slugs of the services that have not confirmed yet. It is deleted only once this list is empty.
   *
   * Read-only: set by the server, ignored in requests.
   */
  unconfirmedServices: z.array(z.string()).optional(),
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
  /**
   * Whether the tenant is a demo: a tenant with an end date. Set when it is created and never changed.
   */
  isDemo: z.boolean().optional(),
  /**
   * When the demo ends; absent unless `isDemo`. Nothing happens by itself then: the tenant stays as it is until an operator suspends or deletes it.
   */
  expiresAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
