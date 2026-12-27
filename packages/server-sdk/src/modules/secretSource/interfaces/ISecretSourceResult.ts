import type { IError } from "@fundusstack/platform-sdk/core";
import type { ISecretLocation } from "./ISecretLocation.ts";

/**
 * The result for one requested secret: its value, or why there is none
 * (`secret_not_found`, `secret_forbidden`, `invalid_secret_path` or
 * `secret_source_rejected`).
 */
export type ISecretSourceResult =
  | (ISecretLocation & { readonly value: string })
  | (ISecretLocation & { readonly error: IError });
