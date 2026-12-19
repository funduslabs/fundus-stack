import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersAttributes`; the client secret is
 * never part of it.
 */
export const identityProvidersAttributesSchema = z.object({
  /** Name shown on the sign-in screen. */
  name: z.string().min(1).max(100).optional(),
  /** The issuer URL of the provider. */
  issuer: z.url().optional(),
  /** The client id the organization registered at the provider. */
  clientId: z.string().min(1).max(255).optional(),
  /** The scopes the sign-in asks for, with `openid`. */
  scopes: z.array(z.string()).optional(),
  /** Lower-case domains whose verified addresses the provider may vouch for. */
  emailDomains: z.array(z.string()).optional(),
  /** `active`, or `disabled` (offered to nobody). */
  status: z.enum(["active", "disabled"]).optional(),
  /**
   * Read-only: the URL to register at the provider as redirect URI.
   */
  redirectUri: z.url().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  clientSecretUpdatedAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
