import type { ISecretReference } from "./ISecretReference.ts";

/** The schemes of secret references: `vault`, `azkv`. */
export type ISecretScheme = ISecretReference extends { readonly scheme: infer TScheme } ? TScheme : never;
