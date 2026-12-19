import { z } from "zod";
import { timestampSchema } from "./timestampSchema.ts";

/**
 * The OpenAPI component `UsersAttributes`.
 */
export const usersAttributesSchema = z.object({
  email: z.email().optional(),
  displayName: z.string().min(1).max(120).optional(),
  locale: z.enum(["en", "de"]).optional(),
  /**
   * The console theme the user chose; absent until they choose one. Only the user sets it, with `PATCH /auth/me`.
   */
  theme: z.enum(["system", "light", "dark"]).optional(),
  /**
   * `invited` users exist only as invitations.
   */
  status: z.enum(["active", "deactivated"]).optional(),
  /**
   * May sign in with an email code even where SSO is enforced; always needs MFA.
   */
  isBreakGlass: z.boolean().optional(),
  /**
   * Id of the user in an identity provider (SCIM `externalId`), unique within the organization. Set by the connector, or by admins while `managedBy` is null.
   */
  externalId: z.string().max(255).nullable().optional(),
  /**
   * `null`, or the id of the connector (SCIM, Fundus Cloud) that maintains this user. Fields it maintains are locked (409 `managed_externally`); admins can only set it to `null` to release the user.
   *
   * Read-only: set by the server, ignored in requests.
   *
   * @example null, "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d71"
   */
  managedBy: z.string().nullable().optional(),
  /**
   * Has at least one active authenticator app.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isMfaEnabled: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastSignInAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
