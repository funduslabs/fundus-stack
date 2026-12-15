import type { ServiceAccountToken } from "./ServiceAccountToken.ts";

/**
 * An access token to insert into the transaction's tenant.
 */
export type NewServiceAccountToken = Pick<
  ServiceAccountToken,
  "id" | "tokenHash" | "serviceAccountId" | "credentialId" | "audience" | "expiresAt"
>;
