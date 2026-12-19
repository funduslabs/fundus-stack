import type { IServiceAccountToken } from "./IServiceAccountToken.ts";

/**
 * An access token to insert into the transaction's tenant.
 */
export type INewServiceAccountToken = Pick<
  IServiceAccountToken,
  "id" | "tokenHash" | "serviceAccountId" | "credentialId" | "audience" | "expiresAt"
>;
