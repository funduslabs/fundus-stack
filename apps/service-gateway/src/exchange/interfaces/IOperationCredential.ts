/**
 * What the gateway does with the credential of a request to an operation of
 * the platform, by its OpenAPI document:
 *
 * - `forwarded`: an operation of the authorisation server
 *   (`x-fundus-credential: forwarded`), which gets the request unchanged.
 * - `public`: `x-fundus-permission: public`; it gets no credential.
 * - `exchanged`: it takes the gateway's JWT instead of a session cookie or an
 *   opaque token.
 * - `unchanged`: any other operation, and a path the document does not
 *   contain (the host page, the files of modules).
 */
export type IOperationCredential = "forwarded" | "public" | "exchanged" | "unchanged";
