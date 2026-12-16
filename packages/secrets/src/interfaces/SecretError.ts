import type { IError } from "@fundusstack/core";

/** Why a secret could not be encrypted or decrypted. */
export type SecretError = IError<"secret_decryption_failed" | "encryption_key_unknown" | "internal">;
