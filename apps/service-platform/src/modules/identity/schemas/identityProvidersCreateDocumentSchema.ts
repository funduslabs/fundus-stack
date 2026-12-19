import { z } from "zod";
import { identityProviderEmailDomainsSchema } from "./identityProviderEmailDomainsSchema.ts";
import { identityProviderScopesSchema } from "./identityProviderScopesSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersCreateDocument`.
 */
export const identityProvidersCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("identity-providers"),
    attributes: z.strictObject({
      name: z.string().min(1).max(100),
      issuer: z.url(),
      clientId: z.string().min(1).max(255),
      /**
       * Write-only: never returned.
       */
      clientSecret: z.string().min(1).max(1000),
      /**
       * @default ["openid","email","profile"]
       */
      scopes: identityProviderScopesSchema.optional(),
      /**
       * @default []
       */
      emailDomains: identityProviderEmailDomainsSchema.optional(),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
