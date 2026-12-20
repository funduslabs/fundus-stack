/**
 * What a test of an identity provider checks, in this order: its discovery
 * document can be fetched, names the configured issuer and usable
 * endpoints, and its key set holds a key that can verify an ID token.
 */
export type IIdentityProviderCheckName = "discovery" | "issuer" | "endpoints" | "signing_keys";
