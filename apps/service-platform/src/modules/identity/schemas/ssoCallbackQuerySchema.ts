import { z } from "zod";

/**
 * The query of `GET /auth/sso/callback` (OpenID Connect Core 1.0
 * § 3.1.2.5, § 3.1.2.6, RFC 9207). Every parameter is optional here, so a
 * callback that lacks one is refused like every other failure: with a
 * redirect to the sign-in screen.
 */
export const ssoCallbackQuerySchema = z.object({
  state: z.string().optional(),
  code: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
  iss: z.string().optional(),
});
