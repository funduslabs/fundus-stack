import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";
import type { IIdentityProviderFieldErrors } from "../interfaces/IIdentityProviderFieldErrors.ts";
import type { IIdentityProvidersTranslate } from "../interfaces/IIdentityProvidersTranslate.ts";
import { wordsOf } from "./wordsOf.ts";

/**
 * What the form can find wrong before it sends: a missing name, client ID
 * or, for a new provider, secret; an issuer that is no https URL; scopes
 * without `openid`.
 *
 * @param draft What the form holds.
 * @param isNew Whether the provider is new, so it needs a secret.
 * @param t The texts of the identity-provider screens.
 * @returns The errors by field; empty when the draft can be sent.
 */
export function identityProviderDraftErrorsOf(
  draft: IIdentityProviderDraft,
  isNew: boolean,
  t: IIdentityProvidersTranslate,
): IIdentityProviderFieldErrors {
  return {
    ...(draft.name.trim() === "" ? { name: t("formNameMissing") } : {}),
    ...(isHttpsUrl(draft.issuer.trim()) ? {} : { issuer: t("formIssuerInvalid") }),
    ...(draft.clientId.trim() === "" ? { clientId: t("formClientIdMissing") } : {}),
    ...(isNew && draft.clientSecret === "" ? { clientSecret: t("formClientSecretMissing") } : {}),
    ...(wordsOf(draft.scopesText).includes("openid") ? {} : { scopesText: t("formScopesMissingOpenid") }),
  };
}

/** Whether `text` is an absolute `https` URL. */
function isHttpsUrl(text: string): boolean {
  return URL.canParse(text) && new URL(text).protocol === "https:";
}
