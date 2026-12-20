import type { IIdentityProvider } from "@fundusstack/platform-sdk";
import { EMPTY_IDENTITY_PROVIDER_DRAFT } from "../constants/EMPTY_IDENTITY_PROVIDER_DRAFT.ts";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";

/**
 * The form of a provider: what it has, and an empty secret, which the
 * platform never shows; the form of a new provider without one.
 *
 * @param provider The provider to change, if any.
 * @returns The draft.
 */
export function identityProviderDraftOf(provider: IIdentityProvider | undefined): IIdentityProviderDraft {
  if (provider === undefined) return EMPTY_IDENTITY_PROVIDER_DRAFT;
  return {
    name: provider.name ?? "",
    issuer: provider.issuer ?? "",
    clientId: provider.clientId ?? "",
    clientSecret: "",
    scopesText: (provider.scopes ?? []).join(" "),
    emailDomainsText: (provider.emailDomains ?? []).join(" "),
  };
}
