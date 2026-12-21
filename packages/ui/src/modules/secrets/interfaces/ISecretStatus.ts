/**
 * What a reference to a secret resolves to for the viewer: `ok`, `missing` (the secret is gone),
 * `sourceUnavailable` (its secret source does not answer) or `noAccess` (the viewer may not list its folder).
 */
export type ISecretStatus = "ok" | "missing" | "sourceUnavailable" | "noAccess";
