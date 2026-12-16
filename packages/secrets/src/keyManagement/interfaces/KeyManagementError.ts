import type { IError } from "@fundusstack/core";

/** Why a data key could not be wrapped, unwrapped or checked. */
export type KeyManagementError = IError<
  | "key_management_unavailable"
  | "secret_decryption_failed"
  | "encryption_key_unknown"
  | "invalid_config"
  | "internal"
>;
