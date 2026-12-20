import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";

/** The form of a new identity provider, with the platform's default scopes. */
export const EMPTY_IDENTITY_PROVIDER_DRAFT = {
  name: "",
  issuer: "",
  clientId: "",
  clientSecret: "",
  scopesText: "openid email profile",
  emailDomainsText: "",
} as const satisfies IIdentityProviderDraft;
