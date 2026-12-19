/**
 * The scopes a sign-in with an identity provider asks for when the
 * organization names none: the subject, the verified address and the name.
 */
export const DEFAULT_IDENTITY_PROVIDER_SCOPES = ["openid", "email", "profile"] as const;
