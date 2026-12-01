import type { SecretReference } from "./SecretReference.ts";

/** The schemes of secret references: `vault`, `azkv`. */
export type SecretScheme = SecretReference["scheme"];
