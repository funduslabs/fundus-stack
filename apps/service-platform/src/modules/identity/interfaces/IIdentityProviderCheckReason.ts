/**
 * Why a check of an identity provider failed: `unreachable` (no answer, or
 * not `200`), `invalid_document` (the discovery document is no JSON
 * object), `issuer_mismatch`, `missing_endpoints`, `unusable_endpoints`
 * (not `https`, or with credentials), `invalid_key_set`, `no_signing_keys`,
 * or `not_checked` when a check it needs failed.
 */
export type IIdentityProviderCheckReason =
  | "unreachable"
  | "invalid_document"
  | "issuer_mismatch"
  | "missing_endpoints"
  | "unusable_endpoints"
  | "invalid_key_set"
  | "no_signing_keys"
  | "not_checked";
