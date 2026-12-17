import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";

/**
 * A service account to insert into the transaction's tenant.
 */
export type NewServiceAccount = Pick<
  ServiceAccount,
  "id" | "name" | "description" | "status" | "ownerId" | "expiresAt"
>;
