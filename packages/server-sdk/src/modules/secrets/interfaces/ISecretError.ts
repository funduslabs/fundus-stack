import type { IError } from "@fundusstack/platform-sdk/core";

/** Why a secret could not be encrypted or decrypted. */
export interface ISecretError extends IError<
  "secret_decryption_failed" | "encryption_key_unknown" | "internal"
> {}
