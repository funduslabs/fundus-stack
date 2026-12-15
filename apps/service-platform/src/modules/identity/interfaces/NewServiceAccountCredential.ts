import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * A credential to insert into the transaction's tenant.
 */
export type NewServiceAccountCredential = Pick<
  ServiceAccountCredential,
  "id" | "serviceAccountId" | "kind" | "name" | "secretHash" | "publicKey"
>;
