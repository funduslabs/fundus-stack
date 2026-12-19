import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";

/**
 * Attributes of a service account an admin can change; absent members stay.
 */
export type IServiceAccountChanges = Partial<
  Pick<IServiceAccount, "name" | "description" | "status" | "expiresAt">
>;
