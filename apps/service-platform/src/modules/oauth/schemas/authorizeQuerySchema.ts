import { z } from "zod";

/**
 * Query parameters of `authorize` (GET /auth/oauth/authorize).
 */
export const authorizeQuerySchema = z.object({
  response_type: z.literal("code"),
  client_id: z.string(),
  /**
   * Exactly one of the application's registered `redirect_uris`.
   */
  redirect_uri: z.url(),
  /**
   * BASE64URL(SHA-256(code_verifier)), RFC 7636.
   */
  code_challenge: z.string().regex(new RegExp("^[A-Za-z0-9_-]{43}$", "u")),
  code_challenge_method: z.literal("S256"),
  /**
   * Returned unchanged; clients should always send it.
   */
  state: z.string().max(512).optional(),
  /**
   * The product resource (RFC 8707), as in its Protected Resource Metadata: `https://<tenant-host>/api/mcp-gateway/mcp/sales`. At most one.
   */
  resource: z.url().optional(),
  /**
   * Space-separated, only `openid`, `profile`, `email` and `offline_access` (accepted and ignored: refresh tokens are always issued). Required with `openid` when `resource` is absent.
   *
   * @example "openid profile email"
   */
  scope: z.string().optional(),
  /**
   * Copied into the ID token; required when `scope` contains `openid`.
   */
  nonce: z.string().max(255).optional(),
  /**
   * `none`: no screens; fails with `login_required` or `consent_required`. `login`: sign in again even with a session. `consent`: ask for consent again.
   */
  prompt: z.enum(["none", "login", "consent"]).optional(),
  /**
   * Seconds since the last authentication after which the user must sign in again (OIDC).
   */
  max_age: z.coerce.number().int().min(0).optional(),
  /**
   * Email address to prefill on the sign-in screen.
   */
  login_hint: z.string().optional(),
});
