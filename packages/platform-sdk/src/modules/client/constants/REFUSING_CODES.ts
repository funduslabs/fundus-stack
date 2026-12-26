import type { IErrorCode } from "../../core/interfaces/IErrorCode.ts";

/**
 * Codes with a status of 500 or above that are an answer about the secret or
 * the tenant, not an outage: the value cannot be decrypted, the source
 * refuses the platform or the request, or the tenant is being deleted.
 */
export const REFUSING_CODES: readonly IErrorCode[] = [
  "secret_decryption_failed",
  "secret_source_auth_failed",
  "secret_source_rejected",
  "tenant_purging",
] as const;
