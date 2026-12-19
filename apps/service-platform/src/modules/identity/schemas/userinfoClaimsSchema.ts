import { z } from "zod";

/**
 * The OpenAPI component `UserinfoClaims`.
 */
export const userinfoClaimsSchema = z.object({
  sub: z.string(),
  tenantId: z.string(),
  email: z.email().optional(),
  email_verified: z.boolean().optional(), // oxlint-disable-line fundus/names -- an OpenID Connect claim (§ 7.6 (3))
  name: z.string().optional(),
  locale: z.enum(["en", "de"]).optional(),
});
