import { z } from "zod";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";

/** zod schema of an `identity-providers` resource: its attributes with `id`, never its client secret. */
export const identityProviderSchema: z.ZodType<IIdentityProvider> = z.object({
  id: z.string(),
  name: z.string().exactOptional(),
  issuer: z.string().exactOptional(),
  clientId: z.string().exactOptional(),
  scopes: z.array(z.string()).exactOptional(),
  emailDomains: z.array(z.string()).exactOptional(),
  status: z.enum(["active", "disabled"]).exactOptional(),
  redirectUri: z.string().exactOptional(),
  clientSecretUpdatedAt: z.string().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
