import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `AuthorizationsAttributes`.
 */
export const authorizationsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["pending", "approved", "denied"]).optional(),
  /**
   * `clientName` of the application.
   *
   * Read-only: set by the server, ignored in requests.
   */
  clientName: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  clientUri: z.url().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  logoUri: z.url().nullable().optional(),
  /**
   * Where the browser goes afterwards; the consent screen shows its host so users can tell look-alike names apart.
   *
   * Read-only: set by the server, ignored in requests.
   */
  redirectUri: z.url().optional(),
  /**
   * Slug of the product the application wants to act in as the user (`resource`); `null` for sign-in only.
   *
   * Read-only: set by the server, ignored in requests.
   */
  product: z.string().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  productName: z.string().nullable().optional(),
  /**
   * Identity claims the application asks for (`openid` for sign-in with Fundus).
   *
   * Read-only: set by the server, ignored in requests.
   */
  claims: z.array(z.enum(["openid", "profile", "email"])).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  expiresAt: timestampSchema.optional(),
});
