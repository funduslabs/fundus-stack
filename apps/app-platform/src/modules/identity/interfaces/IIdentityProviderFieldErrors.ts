import type { IIdentityProviderDraft } from "./IIdentityProviderDraft.ts";

/** The errors of the form of an identity provider, by field. */
export type IIdentityProviderFieldErrors = Partial<Record<keyof IIdentityProviderDraft, string>>;
