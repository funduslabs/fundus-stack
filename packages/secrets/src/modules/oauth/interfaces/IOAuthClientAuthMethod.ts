/**
 * How the client authenticates at the token and revocation endpoints
 * (RFC 6749 §2.3.1); `none` for a public client.
 */
export type IOAuthClientAuthMethod = "client_secret_basic" | "client_secret_post" | "none";
