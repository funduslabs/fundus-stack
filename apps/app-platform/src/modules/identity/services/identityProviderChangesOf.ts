import type { IIdentityProviderAttributes } from "../interfaces/IIdentityProviderAttributes.ts";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";
import { wordsOf } from "./wordsOf.ts";

/**
 * The attributes of a provider as the form holds them; the client secret
 * only when one was typed, so an empty field keeps the current one.
 *
 * @param draft What the form holds.
 * @returns The attributes to send.
 */
export function identityProviderChangesOf(draft: IIdentityProviderDraft): IIdentityProviderAttributes {
  return {
    name: draft.name.trim(),
    issuer: draft.issuer.trim(),
    clientId: draft.clientId.trim(),
    ...(draft.clientSecret === "" ? {} : { clientSecret: draft.clientSecret }),
    scopes: wordsOf(draft.scopesText),
    emailDomains: wordsOf(draft.emailDomainsText.toLowerCase()),
  };
}
