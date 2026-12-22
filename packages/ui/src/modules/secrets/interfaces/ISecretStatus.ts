/**
 * What a reference to a secret resolves to for the viewer: `ok`, `missing` (the secret is gone),
 * `sourceUnavailable` (its secret source does not answer), `noAccess` (the viewer may not list its folder) or
 * `unknown` (not known, e.g. while the product still looks the secret up).
 */
export type ISecretStatus = "ok" | "missing" | "sourceUnavailable" | "noAccess" | "unknown";
