import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";

/**
 * A service account to insert into the transaction's tenant.
 */
export type INewServiceAccount = Pick<
  IServiceAccount,
  "id" | "name" | "description" | "status" | "ownerId" | "expiresAt"
>;
