import type { IError } from "@fundusstack/platform-sdk/core";

/** Why a data key could not be wrapped, unwrapped or checked. */
export interface IKeyManagementError extends IError<
  | "key_management_unavailable"
  | "secret_decryption_failed"
  | "encryption_key_unknown"
  | "invalid_config"
  | "internal"
> {}
