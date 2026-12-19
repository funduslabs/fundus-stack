import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { identityProviderEmailDomainsSchema } from "./identityProviderEmailDomainsSchema.ts";
import { identityProviderScopesSchema } from "./identityProviderScopesSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersUpdateDocument`.
 */
export const identityProvidersUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("identity-providers"),
    id: idSchema,
    attributes: z.strictObject({
      name: z.string().min(1).max(100).optional(),
      issuer: z.url().optional(),
      clientId: z.string().min(1).max(255).optional(),
      /**
       * Write-only: replaces the client secret; never returned.
       */
      clientSecret: z.string().min(1).max(1000).optional(),
      scopes: identityProviderScopesSchema.optional(),
      emailDomains: identityProviderEmailDomainsSchema.optional(),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
