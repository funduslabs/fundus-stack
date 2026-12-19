import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/**
 * A credential to insert into the transaction's tenant.
 */
export type INewServiceAccountCredential = Pick<
  IServiceAccountCredential,
  "id" | "serviceAccountId" | "kind" | "name" | "secretHash" | "publicKey"
>;
