import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";

/**
 * Attributes of a service account an admin can change; absent members stay.
 */
export type ServiceAccountChanges = Partial<
  Pick<ServiceAccount, "name" | "description" | "status" | "expiresAt">
>;
