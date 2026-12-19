import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `SessionsAttributes`.
 */
export const sessionsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  principalType: z.enum(["user", "operator"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  email: z.email().optional(),
  /**
   * `sso` sessions come from a single sign-on with an identity provider of the organization.
   *
   * Read-only: set by the server, ignored in requests.
   */
  method: z.enum(["email_code", "sso"]).optional(),
  /**
   * An authenticator or recovery code was verified.
   *
   * Read-only: set by the server, ignored in requests.
   */
  hasMfa: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  isBreakGlass: z.boolean().optional(),
  /**
   * The session of this request.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isCurrent: z.boolean().optional(),
  /**
   * Last time the user proved a factor in this session: the sign-in, or `POST /auth/sessions/current/reauthenticate`. Sensitive MFA changes need it at most 10 minutes old.
   *
   * Read-only: set by the server, ignored in requests.
   */
  authenticatedAt: timestampSchema.optional(),
  /**
   * Updated at most once a minute.
   *
   * Read-only: set by the server, ignored in requests.
   */
  lastActiveAt: timestampSchema.optional(),
  /**
   * User agent of the browser that signed in.
   *
   * Read-only: set by the server, ignored in requests.
   */
  userAgent: z.string().nullable().optional(),
  /**
   * Address of the last request, shortened to /24 (IPv4) or /48 (IPv6).
   *
   * Read-only: set by the server, ignored in requests.
   */
  ipAddress: z.string().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  expiresAt: timestampSchema.optional(),
});
